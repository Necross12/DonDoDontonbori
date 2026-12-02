/*
Inicio de sesión con Google (POST /auth/google) con la API real y MongoDB en memoria, M1 · KAN-65.

Google se simula: `google-auth-library` se sustituye con jest.mock y `verifyIdToken` devuelve lo que
indique cada caso de datos/google.json. Así no hace falta ninguna cuenta real de Google (AUTH-10 dice
"simulado") y la prueba no sale a la red.
*/
import '../configuracion/env';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import request from 'supertest';
import User from '../../../backend/src/models/user';
import { buildApp } from '../configuracion/app';
import { createUser } from '../configuracion/data';
import { clearDb, startDb, stopDb } from '../configuracion/db';

const mockVerificar = jest.fn();

// authController crea el cliente de Google al importarse: el doble llama a mockVerificar hasta
// que se usa, cuando la constante ya existe.
jest.mock('google-auth-library', () => ({
  OAuth2Client: jest.fn().mockImplementation(() => ({
    verifyIdToken: (opciones: unknown) => mockVerificar(opciones),
  })),
}));

interface CasoGoogle {
  caso: string;
  descripcion: string;
  verificacion: 'ok' | 'falla';
  payload?: Record<string, unknown>;
  cuentaPrevia?: string;
  esperado: number;
  mensaje?: string;
  usuario?: { name: string; email: string; role: string };
}

const { casos } = JSON.parse(readFileSync(join(__dirname, 'datos', 'google.json'), 'utf8')) as {
  casos: CasoGoogle[];
};

// El esquema pide un idToken de 20 caracteres o más; su contenido lo "verifica" el doble de prueba
const ID_TOKEN = 'token-de-google-simulado-para-pruebas';
const app = buildApp();

/** Hace que la verificación de Google responda como indica el caso. */
function simularGoogle(caso: Pick<CasoGoogle, 'verificacion' | 'payload'>): void {
  if (caso.verificacion === 'falla') {
    mockVerificar.mockRejectedValue(new Error('Token used too late'));
  } else {
    mockVerificar.mockResolvedValue({ getPayload: () => caso.payload });
  }
}

beforeAll(startDb, 180_000);
afterAll(stopDb);
afterEach(async () => {
  mockVerificar.mockReset();
  await clearDb();
});

describe('Inicio de sesión con Google', () => {
  it.each(casos)('$caso $descripcion → $esperado', async (caso) => {
    if (caso.cuentaPrevia) await createUser(caso.cuentaPrevia);
    simularGoogle(caso);

    const respuesta = await request(app).post('/auth/google').send({ idToken: ID_TOKEN });

    expect(respuesta.status).toBe(caso.esperado);
    if (caso.mensaje) {
      expect(respuesta.body).toEqual({ success: false, message: caso.mensaje });
    }
    if (caso.usuario) {
      expect(respuesta.body.token).toEqual(expect.any(String));
      expect(respuesta.body.user).toMatchObject(caso.usuario);
    }
  });

  it('pide a Google que verifique el idToken recibido', async () => {
    simularGoogle(casos[0] as CasoGoogle);

    await request(app).post('/auth/google').send({ idToken: ID_TOKEN });

    expect(mockVerificar).toHaveBeenCalledWith(expect.objectContaining({ idToken: ID_TOKEN }));
  });

  it('entrar dos veces con la misma cuenta de Google no crea un usuario repetido', async () => {
    const nueva = casos.find((caso) => caso.payload?.['sub'] === 'g-200') as CasoGoogle;
    simularGoogle(nueva);

    const primera = await request(app).post('/auth/google').send({ idToken: ID_TOKEN });
    const segunda = await request(app).post('/auth/google').send({ idToken: ID_TOKEN });

    expect(primera.status).toBe(200);
    expect(segunda.status).toBe(200);
    expect(segunda.body.user.id).toBe(primera.body.user.id);
    expect(await User.countDocuments({ email: 'nueva@dondo.test' })).toBe(1);
  });

  it('una cuenta local vinculada guarda el identificador de Google', async () => {
    const vincular = casos.find((caso) => caso.payload?.['sub'] === 'g-300') as CasoGoogle;
    await createUser('publicador@dondo.test');
    simularGoogle(vincular);

    await request(app).post('/auth/google').send({ idToken: ID_TOKEN });
    const publicador = await User.findOne({ email: 'publicador@dondo.test' }).select('+googleID');

    expect(publicador?.googleID).toBe('g-300');
  });

  it('(inválido) sin idToken → 400 y no se llama a Google', async () => {
    const respuesta = await request(app).post('/auth/google').send({});

    expect(respuesta.status).toBe(400);
    expect(mockVerificar).not.toHaveBeenCalled();
  });
});
