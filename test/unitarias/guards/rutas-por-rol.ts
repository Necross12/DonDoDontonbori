import { join } from 'node:path';
import { Role } from '../../../src/app/shared/services/session';
import { leerCsv, lista } from '../../compartido/leer-csv';

export interface CasoRuta {
  caso: string;
  rol: Role;
  ruta: string;
  roles: Role[];
  destino: string;
}

/** Casos rol × ruta de datos/rutas-por-rol.csv para un guard. */
export function casosDeRutas(guard: 'permission' | 'guest'): CasoRuta[] {
  return leerCsv(join(__dirname, 'datos', 'rutas-por-rol.csv'))
    .filter((fila) => fila['guard'] === guard)
    .map((fila) => ({
      caso: fila['caso'] ?? '',
      rol: fila['rol'] as Role,
      ruta: fila['ruta'] ?? '',
      roles: lista(fila['roles_permitidos']) as Role[],
      destino: fila['destino_esperado'] ?? '',
    }));
}
