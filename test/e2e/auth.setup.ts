import { expect, test as setup } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { cuenta, env, estadoDe, type Rol } from './entorno';

/** Inicia sesión por la API (rápido) y guarda el token como lo hace la app (localStorage). */
for (const rol of ['admin', 'publisher', 'reader'] as Rol[]) {
  setup(`sesión de ${rol}`, async ({ request }) => {
    const respuesta = await request.post(`${env.apiUrl}/auth/login`, {
      data: cuenta(rol),
      timeout: 120_000,
    });
    expect(respuesta.status(), `Login de ${rol} contra ${env.apiUrl}`).toBe(200);
    const { token } = (await respuesta.json()) as { token: string };

    const archivo = estadoDe(rol);
    mkdirSync(dirname(archivo), { recursive: true });
    writeFileSync(
      archivo,
      JSON.stringify({
        cookies: [],
        origins: [
          {
            origin: new URL(env.baseUrl).origin,
            localStorage: [{ name: 'dondo.token', value: token }],
          },
        ],
      }),
    );
  });
}
