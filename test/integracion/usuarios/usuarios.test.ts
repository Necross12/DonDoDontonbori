/*
Usuarios, roles y permisos con la API real (Supertest + MongoDB en memoria), M1 · KAN-65.

- USR-01 / AUTH-03: tabla de decisión de permisos por rol (datos/permisos-por-rol.csv). Cada fila es
  una acción del README y cada columna lo que espera un visitante, un lector, un publicador y un
  administrador.
- USR-02 y USR-04: cambio de rol válido e inválido.
- El resto cubre las reglas del administrador sobre las cuentas (no cambiarse el propio rol, no
  suspenderse ni eliminarse a sí mismo, avisos al usuario y cuenta inexistente).

Los usuarios salen de test/compartido/datos/usuarios.csv. La cuenta "objetivo" de las acciones de
administración es la de publicador2@dondo.test.
*/
import '../configuracion/env';
import { join } from 'node:path';
import request from 'supertest';
import Notification from '../../../backend/src/models/notification';
import User from '../../../backend/src/models/user';
import { leerCsv } from '../../compartido/leer-csv';
import { buildApp } from '../configuracion/app';
import { bearer, createUser, loadComics, type TestUser } from '../configuracion/data';
import { clearDb, startDb, stopDb } from '../configuracion/db';

const app = buildApp();
const permisos = leerCsv(join(__dirname, 'datos', 'permisos-por-rol.csv'));

type Rol = 'visitante' | 'lector' | 'publicador' | 'admin';
const ROLES: Rol[] = ['visitante', 'lector', 'publicador', 'admin'];
const SIN_PERMISO = 'No tienes permiso para realizar esta acción.';

/** Cuerpo válido de cada acción; la celda "cuerpo" del CSV dice cuál usar. */
const cuerpos: Record<string, object> = {
  comic: {
    title: 'Cómic de permisos',
    description: 'Cómic creado solo para la tabla de decisión de permisos.',
    cover: '/comics/comic-de-permisos/cover.jpg',
    publisher: 'DonDo Pruebas',
    status: 'ongoing',
    genres: ['Acción'],
    involved: [{ name: 'Ana Pruebas', role: 'writer' }],
  },
  tag: { name: 'Tag de permisos' },
  rol: { role: 'publisher' },
  estado: { status: 'banned' },
};

let usuarios: Record<Exclude<Rol, 'visitante'>, TestUser>;
let objetivo: TestUser;

/** Petición con el método y la ruta indicados, con el token del rol si no es visitante. */
function peticion(metodo: string, ruta: string, rol: Rol) {
  const solicitud = request(app)[metodo.toLowerCase() as 'get' | 'post' | 'patch' | 'delete'](ruta);
  return rol === 'visitante' ? solicitud : solicitud.set(...bearer(usuarios[rol]));
}

beforeAll(startDb, 180_000);
afterAll(stopDb);

beforeEach(async () => {
  await loadComics();
  usuarios = {
    admin: await createUser('admin@dondo.test'),
    publicador: await createUser('publicador@dondo.test'),
    lector: await createUser('lector@dondo.test'),
  };
  objetivo = await createUser('publicador2@dondo.test');
});

afterEach(clearDb);

describe('USR-01 tabla de decisión de permisos por rol', () => {
  const casos = permisos.flatMap((fila) =>
    ROLES.map((rol) => ({
      caso: fila['caso'] ?? '',
      accion: fila['accion'] ?? '',
      metodo: fila['metodo'] ?? 'GET',
      ruta: fila['ruta'] ?? '',
      cuerpo: fila['cuerpo'] ?? '',
      rol,
      esperado: Number(fila[rol]),
    })),
  );

  it.each(casos)('$caso $rol: $accion → $esperado', async (caso) => {
    const ruta = caso.ruta.replace(':objetivo', objetivo.id);
    const cuerpo = caso.cuerpo ? cuerpos[caso.cuerpo] : undefined;

    const respuesta = await peticion(caso.metodo, ruta, caso.rol).send(cuerpo);

    expect(respuesta.status).toBe(caso.esperado);
    if (caso.esperado === 401) {
      expect(respuesta.body.message).toBe('Necesitas iniciar sesión.');
    }
    if (caso.esperado === 403) {
      expect(respuesta.body.message).toBe(SIN_PERMISO);
    }
  });
});

describe('Cambio de rol', () => {
  it('USR-02 un lector que pasa a publicador puede crear cómics sin volver a iniciar sesión', async () => {
    const antes = await peticion('POST', '/comics', 'lector').send(cuerpos['comic']);

    const cambio = await peticion('PATCH', `/users/${usuarios.lector.id}/role`, 'admin').send({
      role: 'publisher',
    });
    const despues = await peticion('POST', '/comics', 'lector').send(cuerpos['comic']);

    expect(antes.status).toBe(403);
    expect(cambio.status).toBe(200);
    expect(cambio.body.data).toMatchObject({ id: usuarios.lector.id, role: 'publisher' });
    expect(despues.status).toBe(201);
  });

  it('USR-02 el usuario recibe un aviso de su nuevo rol', async () => {
    await peticion('PATCH', `/users/${usuarios.lector.id}/role`, 'admin').send({
      role: 'publisher',
    });

    const avisos = await Notification.find({ userId: usuarios.lector.id, type: 'role_changed' });

    expect(avisos).toHaveLength(1);
  });

  it('USR-02 asignar el mismo rol que ya tenía no genera aviso', async () => {
    const respuesta = await peticion('PATCH', `/users/${usuarios.lector.id}/role`, 'admin').send({
      role: 'reader',
    });

    expect(respuesta.status).toBe(200);
    expect(await Notification.countDocuments({ userId: usuarios.lector.id })).toBe(0);
  });

  it.each(['superadmin', 'ADMIN', ''])(
    'USR-04 asignar el rol "%s" → 400 "Rol inválido." y el rol no cambia',
    async (rol) => {
      const respuesta = await peticion('PATCH', `/users/${usuarios.lector.id}/role`, 'admin').send({
        role: rol,
      });
      const lector = await User.findById(usuarios.lector.id);

      expect(respuesta.status).toBe(400);
      expect(respuesta.body.message).toBe('Rol inválido.');
      expect(lector?.role).toBe('reader');
    },
  );

  it('el administrador no puede cambiar su propio rol', async () => {
    const respuesta = await peticion('PATCH', `/users/${usuarios.admin.id}/role`, 'admin').send({
      role: 'reader',
    });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.message).toBe('No puedes cambiar tu propio rol.');
  });
});

describe('Administración de cuentas', () => {
  it('USR-01 el administrador ve la lista sin contraseñas ni datos internos', async () => {
    const respuesta = await peticion('GET', '/users', 'admin');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.data).toHaveLength(4);
    for (const usuario of respuesta.body.data) {
      expect(Object.keys(usuario).sort()).toEqual(
        ['creationDate', 'email', 'id', 'name', 'role', 'status'].sort(),
      );
    }
  });

  it('una cuenta que no existe → 404', async () => {
    await User.findByIdAndDelete(objetivo.id);

    const respuesta = await peticion('GET', `/users/${objetivo.id}`, 'admin');

    expect(respuesta.status).toBe(404);
    expect(respuesta.body.message).toBe('User no encontrado');
  });

  it('USR-03 suspender una cuenta que ya estaba suspendida no repite el aviso', async () => {
    await peticion('PATCH', `/users/${objetivo.id}/status`, 'admin').send({ status: 'banned' });
    await peticion('PATCH', `/users/${objetivo.id}/status`, 'admin').send({ status: 'banned' });

    const avisos = await Notification.countDocuments({
      userId: objetivo.id,
      type: 'account_suspended',
    });

    expect(avisos).toBe(1);
  });

  it('el administrador no puede suspenderse ni eliminarse a sí mismo', async () => {
    const suspender = await peticion('PATCH', `/users/${usuarios.admin.id}/status`, 'admin').send({
      status: 'banned',
    });
    const eliminar = await peticion('DELETE', `/users/${usuarios.admin.id}`, 'admin');

    expect(suspender.status).toBe(400);
    expect(suspender.body.message).toBe('No puedes suspender tu propia cuenta.');
    expect(eliminar.status).toBe(400);
    expect(eliminar.body.message).toBe('No puedes eliminar tu propia cuenta.');
  });

  it('eliminar una cuenta la quita de la lista; eliminarla otra vez → 404', async () => {
    const eliminar = await peticion('DELETE', `/users/${objetivo.id}`, 'admin');
    const otraVez = await peticion('DELETE', `/users/${objetivo.id}`, 'admin');

    expect(eliminar.status).toBe(200);
    expect(await User.findById(objetivo.id)).toBeNull();
    expect(otraVez.status).toBe(404);
  });
});

describe('Perfil propio (PATCH /users/me)', () => {
  it('cualquier usuario con sesión puede cambiar su nombre', async () => {
    const respuesta = await peticion('PATCH', '/users/me', 'lector').send({ name: 'Lector Nuevo' });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.user).toMatchObject({ name: 'Lector Nuevo', role: 'reader' });
  });

  it('no se puede cambiar el rol desde el perfil (esquema estricto)', async () => {
    const respuesta = await peticion('PATCH', '/users/me', 'lector').send({ role: 'admin' });
    const lector = await User.findById(usuarios.lector.id);

    expect(respuesta.status).toBe(400);
    expect(lector?.role).toBe('reader');
  });
});
