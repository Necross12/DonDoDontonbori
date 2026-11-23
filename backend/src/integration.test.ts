import 'dotenv/config';
import { describe, expect, it } from 'vitest';

// Estas pruebas usan el backend y la base de datos local de pruebas.
// Antes de ejecutarlas, iniciar el servidor con: npm run api:auth
const API_URL = process.env.TEST_API_URL || 'http://localhost:3000';

// Las contraseñas se guardan en .env, nunca en el repositorio.
async function iniciarSesion(email: string, passwordVariable: string) {
  const password = process.env[passwordVariable];
  if (!password) {
    throw new Error(`Falta ${passwordVariable} en el archivo .env`);
  }

  const respuesta = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  expect(respuesta.status).toBe(200);
  const sesion = (await respuesta.json()) as {
    token: string;
    user: { id: string; role: string };
  };
  expect(sesion.token).toBeTruthy();
  return sesion;
}

describe('Pruebas de integración del backend', () => {
  it('rechaza un token de Google inválido', async () => {
    const respuesta = await fetch(`${API_URL}/auth/google`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: 'token-de-google-invalido-de-prueba' }),
    });

    expect(respuesta.status).toBe(401);
    const datos = (await respuesta.json()) as { success: boolean; message: string };
    expect(datos.success).toBe(false);
    expect(datos.message).toContain('No se pudo autenticar');
  });

  it('invalida el token después de cerrar sesión', async () => {
    const sesion = await iniciarSesion('admin@dondo.test', 'TEST_ADMIN_PASSWORD');
    const headers = { Authorization: `Bearer ${sesion.token}` };

    const antes = await fetch(`${API_URL}/auth/me`, { headers });
    expect(antes.status).toBe(200);

    const salida = await fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      headers,
    });
    expect(salida.status).toBe(200);

    const despues = await fetch(`${API_URL}/auth/me`, { headers });
    expect(despues.status).toBe(401);
  });

  it('permite al publicador crear un cómic válido', async () => {
    const sesion = await iniciarSesion('publicador@dondo.test', 'TEST_PUBLISHER_PASSWORD');
    expect(sesion.user.role).toBe('publisher');

    const comic = {
      title: `Comic Prueba ${Date.now()}`,
      description: 'Historia creada para comprobar el registro de cómics.',
      publisher: 'Editorial de prueba',
      cover: '/recursos/portada-default.jpg',
      status: 'ongoing',
      genres: ['Acción'],
      involved: [{ name: 'Autor Prueba', role: 'writer' }],
    };

    const respuesta = await fetch(`${API_URL}/comics`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${sesion.token}`,
      },
      body: JSON.stringify(comic),
    });

    expect(respuesta.status).toBe(201);
    const creado = (await respuesta.json()) as {
      id: string;
      status: string;
      owner: string;
    };
    expect(creado.id).toBeTruthy();
    expect(creado.status).toBe('ongoing');
    expect(creado.owner).toBe(sesion.user.id);
  });

  it('rechaza un cómic sin título', async () => {
    const sesion = await iniciarSesion('publicador@dondo.test', 'TEST_PUBLISHER_PASSWORD');

    const comicInvalido = {
      description: 'Historia sin título para comprobar la validación.',
      publisher: 'Editorial de prueba',
      cover: '/recursos/portada-default.jpg',
      status: 'ongoing',
      genres: ['Acción'],
      involved: [{ name: 'Autor Prueba', role: 'writer' }],
    };

    const respuesta = await fetch(`${API_URL}/comics`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${sesion.token}`,
      },
      body: JSON.stringify(comicInvalido),
    });

    expect(respuesta.status).toBe(400);
  });

  it('impide a un lector modificar roles', async () => {
    const sesion = await iniciarSesion('lector@dondo.test', 'TEST_READER_PASSWORD');
    expect(sesion.user.role).toBe('reader');

    const respuesta = await fetch(`${API_URL}/users/000000000000000000000001/role`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${sesion.token}`,
      },
      body: JSON.stringify({ role: 'admin' }),
    });

    expect(respuesta.status).toBe(403);
    const datos = (await respuesta.json()) as { success: boolean };
    expect(datos.success).toBe(false);
  });
});
