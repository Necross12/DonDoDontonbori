import { readFileSync } from 'node:fs';
import { join } from 'node:path';

export type Rol = 'admin' | 'publisher' | 'reader';

function requerida(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre} (ver .env.e2e.example).`);
  return valor;
}

export const env = {
  get baseUrl() {
    return requerida('E2E_BASE_URL');
  },
  get apiUrl() {
    return requerida('E2E_API_URL').replace(/\/$/, '');
  },
};

export function cuenta(rol: Rol): { email: string; password: string } {
  const prefijo = `E2E_${rol.toUpperCase()}`;
  return { email: requerida(`${prefijo}_EMAIL`), password: requerida(`${prefijo}_PASSWORD`) };
}

/** Archivos de sesión que escribe auth.setup.ts (carpeta ignorada por git). */
const DIR_AUTH = join(process.cwd(), 'test-results', 'e2e-auth');
export const estadoDe = (rol: Rol) => join(DIR_AUTH, `${rol}.json`);

export function tokenDe(rol: Rol): string {
  const estado = JSON.parse(readFileSync(estadoDe(rol), 'utf8')) as {
    origins: { localStorage: { name: string; value: string }[] }[];
  };
  const token = estado.origins[0]?.localStorage.find((i) => i.name === 'dondo.token')?.value;
  if (!token) throw new Error(`No hay token guardado para ${rol}; ¿corrió el proyecto setup?`);
  return token;
}

/** Título único por prueba para no chocar con datos de otras corridas. */
export const tituloUnico = (prefijo: string) =>
  `${prefijo} ${Date.now()}-${Math.floor(Math.random() * 1000)}`;
