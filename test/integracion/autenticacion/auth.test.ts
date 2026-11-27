/*
Aclaración: se usan los usuarios de prueba definidos en el README. Las pruebas de integración se
hacen con elementos locales (MongoDB en memoria y la API real sin S3) para no cargar S3 ni la base
de datos real, manteniendo los mismos nombres de usuario por consistencia.

  Administrador   admin@dondo.test        Admin12345
  Publicador      publicador@dondo.test   Publisher12345
  Lector          lector@dondo.test       Reader12345

No se hacen pruebas de Google porque no se cuenta con una cuenta para eso y los miembros del equipo
no quieren poner en peligro sus cuentas haciéndolas públicas para este ejercicio.

Datos: datos/registro-validos.csv, datos/registro-invalidos.csv y datos/inicio-sesion-invalido.csv
*/
import '../configuracion/env';
import { join } from 'node:path';
import request from 'supertest';
import User from '../../../backend/src/models/user';
import { usuariosDePrueba, type UsuarioPrueba } from '../../compartido/datos';
import { leerCsv } from '../../compartido/leer-csv';
import { buildApp } from '../configuracion/app';
import { clearDb, startDb, stopDb } from '../configuracion/db';

// El login y el registro admiten 20 intentos cada 15 min (AUTH-13); aquí se hacen más de 20.
jest.mock('express-rate-limit', () => ({
  rateLimit: () => (_req: unknown, _res: unknown, next: () => void) => next(),
}));

const app = buildApp();
const datos = (archivo: string) => leerCsv(join(__dirname, 'datos', archivo));

const cuentas = usuariosDePrueba();
const cuentasBase = cuentas.filter((cuenta) => cuenta.grupo === 'base');
const registrosValidos = datos('registro-validos.csv');
const registrosInvalidos = datos('registro-invalidos.csv');
const inicioSesionInvalido = datos('inicio-sesion-invalido.csv');

const MENSAJE_LOGIN_INCORRECTO =
  'Correo o contraseña incorrectos. Si te registraste con Google, usa "Continuar con Google".';

/** Crea la cuenta en la base en memoria con su contraseña cifrada, como lo hace el registro. */
async function crearCuenta(cuenta: UsuarioPrueba): Promise<void> {
  const usuario = new User({
    name: cuenta.name,
    email: cuenta.email,
    role: cuenta.role,
    status: cuenta.status,
  });
  await usuario.setPassword(cuenta.password);
  await usuario.save();
}

const iniciarSesion = (email: string, password: string) =>
  request(app).post('/auth/login').send({ email, password });

beforeAll(startDb, 180_000);
afterAll(stopDb);
afterEach(clearDb);

describe('Inicio de sesión', () => {
  it.each(cuentasBase)(
    'AUTH-01 iniciar sesión con una cuenta ya existente de $role',
    async (cuenta) => {
      await crearCuenta(cuenta);

      const respuesta = await iniciarSesion(cuenta.email, cuenta.password);

      expect(respuesta.status).toBe(200);
      expect(respuesta.body.token).toEqual(expect.any(String));
      expect(respuesta.body.user).toMatchObject({
        name: cuenta.name,
        email: cuenta.email,
        role: cuenta.role,
      });
      expect(respuesta.body.user).not.toHaveProperty('password');
    },
  );

  // Lector con contraseña incorrecta, cuenta que no existe y cuenta suspendida
  it.each(inicioSesionInvalido)(
    '$caso (incorrecto) iniciar sesión con $email y la contraseña $password',
    async ({ email, password, expected_status }) => {
      const cuenta = cuentas.find((candidata) => candidata.email === email);
      if (cuenta) await crearCuenta(cuenta);

      const respuesta = await iniciarSesion(email ?? '', password ?? '');

      expect(respuesta.status).toBe(Number(expected_status));
      expect(respuesta.body.success).toBe(false);
      expect(respuesta.body).not.toHaveProperty('token');
      if (respuesta.status === 401) expect(respuesta.body.message).toBe(MENSAJE_LOGIN_INCORRECTO);
    },
  );

  it('(incorrecto) iniciar sesión sin escribir la contraseña', async () => {
    const respuesta = await iniciarSesion('lector@dondo.test', '');

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.message).toBe('La contraseña es obligatoria.');
  });
});

describe('Crear usuario', () => {
  it.each(registrosValidos)(
    '$caso crear usuario de manera correcta: $name, $email',
    async ({ name, email, password, expected_status }) => {
      const respuesta = await request(app).post('/auth/register').send({ name, email, password });
      const correo = (email ?? '').toLowerCase();

      expect(respuesta.status).toBe(Number(expected_status));
      expect(respuesta.body.token).toEqual(expect.any(String));
      // Toda cuenta nueva nace como lector y el correo se guarda en minúsculas
      expect(respuesta.body.user).toMatchObject({ email: correo, role: 'reader' });

      const guardado = await User.findOne({ email: correo }).select('+password');
      expect(guardado?.password).toBeDefined();
      expect(guardado?.password).not.toBe(password);
    },
  );

  it.each(registrosInvalidos)(
    '$caso (inválido) crear usuario con "$name", "$email", "$password"',
    async ({ name, email, password, expected_status, expected_message }) => {
      // Para probar el correo repetido, la cuenta tiene que existir antes
      const existente = cuentas.find((cuenta) => cuenta.email === email);
      if (expected_status === '409' && existente) await crearCuenta(existente);

      const respuesta = await request(app).post('/auth/register').send({ name, email, password });

      expect(respuesta.status).toBe(Number(expected_status));
      expect(respuesta.body.success).toBe(false);
      expect(respuesta.body).not.toHaveProperty('token');
      if (expected_message) expect(respuesta.body.message).toBe(expected_message);
    },
  );

  it('AUTH-09 (inválido) crear usuario pidiendo el rol de administrador', async () => {
    const gon = registrosValidos.find((fila) => fila['name'] === 'gon');
    const { name, email, password } = gon ?? {};

    const respuesta = await request(app)
      .post('/auth/register')
      .send({ name, email, password, role: 'admin' });

    expect(respuesta.status).toBe(400);
    expect(await User.countDocuments({ email })).toBe(0);
  });
});

describe('Cerrar sesión', () => {
  it('AUTH-11 con la cuenta de lector entrar, ver la sesión y salir', async () => {
    const lector = cuentasBase.find((cuenta) => cuenta.role === 'reader') as UsuarioPrueba;
    await crearCuenta(lector);

    const entrada = await iniciarSesion(lector.email, lector.password);
    const token = `Bearer ${entrada.body.token as string}`;

    const sesion = await request(app).get('/auth/me').set('Authorization', token);
    expect(sesion.status).toBe(200);
    expect(sesion.body.user).toMatchObject({ email: lector.email, role: 'reader' });

    const salida = await request(app).post('/auth/logout').set('Authorization', token);
    expect(salida.status).toBe(200);

    // Al salir, el token anterior ya no sirve
    const despues = await request(app).get('/auth/me').set('Authorization', token);
    expect(despues.status).toBe(401);
  });
});
