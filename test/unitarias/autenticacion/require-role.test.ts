/*
Middleware requireRole (backend/src/middleware/requireRole.ts): decide si una petición pasa según el
rol del usuario ya autenticado. Es la parte "por rol" de la tabla de decisión USR-01, sin base de
datos ni Express: la respuesta y next() son dobles de prueba.

Datos: datos/require-role.csv. "esperado" es 401, 403 o "next" (la petición sigue).
*/
import { join } from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import { requireRole } from '../../../backend/src/middleware/requireRole';
import type { Role } from '../../../backend/src/models/user';
import { leerCsv, lista } from '../../compartido/leer-csv';

const casos = leerCsv(join(__dirname, 'datos', 'require-role.csv'));

describe('requireRole', () => {
  let respuesta: { status: jest.Mock; json: jest.Mock };
  let siguiente: jest.Mock;

  beforeEach(() => {
    respuesta = { status: jest.fn(), json: jest.fn() };
    respuesta.status.mockReturnValue(respuesta);
    siguiente = jest.fn();
  });

  it.each(casos)('$caso $descripcion → $esperado', (fila) => {
    const peticion = (fila['rol'] ? { Usuario: { id: 'u-1', role: fila['rol'] } } : {}) as Request;
    const middleware = requireRole(...(lista(fila['permitidos'] ?? '') as Role[]));

    middleware(peticion, respuesta as unknown as Response, siguiente as NextFunction);

    if (fila['esperado'] === 'next') {
      expect(siguiente).toHaveBeenCalledTimes(1);
      expect(respuesta.status).not.toHaveBeenCalled();
    } else {
      expect(siguiente).not.toHaveBeenCalled();
      expect(respuesta.status).toHaveBeenCalledWith(Number(fila['esperado']));
      expect(respuesta.json).toHaveBeenCalledWith({
        success: false,
        message:
          fila['esperado'] === '401'
            ? 'Necesitas iniciar sesión.'
            : 'No tienes permiso para realizar esta acción.',
      });
    }
  });
});
