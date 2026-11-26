import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Role } from '../../../src/app/shared/services/session';

export interface CasoRuta {
  caso: string;
  rol: Role;
  ruta: string;
  roles: Role[];
  destino: string;
}

/** Casos rol × ruta de test/fixtures/favoritos/rutas-por-rol.csv para un guard. */
export function casosDeRutas(guard: 'permission' | 'guest'): CasoRuta[] {
  const archivo = join(__dirname, '../../fixtures/favoritos/rutas-por-rol.csv');
  const [, ...filas] = readFileSync(archivo, 'utf8').trim().split(/\r?\n/);

  return filas
    .map((fila) => fila.split(','))
    .filter(([, nombre]) => nombre === guard)
    .map(([caso, , rol, ruta, roles, destino]) => ({
      caso,
      rol: rol as Role,
      ruta,
      roles: roles ? (roles.split('|') as Role[]) : [],
      destino,
    }));
}
