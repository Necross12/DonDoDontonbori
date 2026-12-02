/*
Controlador de usuarios (backend/src/controllers/userController.ts), caja blanca. Las pruebas de
integración (test/integracion/usuarios/) cubren las rutas; aquí se prueban las ramas que una ruta
no puede alcanzar porque Express siempre trae el :id:
- sin id → 400 "El ID es requerido";
- id que llega como lista → se usa el primero;
- id de un usuario que ya no existe → 404 (en cada acción por id);
- perfil propio de un usuario que ya no existe → 404.
El modelo de Mongoose se simula con jest.spyOn: no hay base de datos.

Datos:
  datos/controlador-sin-id.csv     acciones que exigen el :id
  datos/usuario-inexistente.csv    acciones que responden 404 si el usuario no existe
*/
import { join } from 'node:path';
import type { Request, Response } from 'express';
import * as controlador from '../../../backend/src/controllers/userController';
import User from '../../../backend/src/models/user';
import { leerCsv } from '../../compartido/leer-csv';

const accionesConId = leerCsv(join(__dirname, 'datos', 'controlador-sin-id.csv'));
const accionesUsuarioInexistente = leerCsv(join(__dirname, 'datos', 'usuario-inexistente.csv'));

type Accion = 'getUserById' | 'updateRole' | 'updateStatus' | 'deleteUserById';

describe('userController', () => {
  let respuesta: { status: jest.Mock; json: jest.Mock };

  beforeEach(() => {
    respuesta = { status: jest.fn(), json: jest.fn() };
    respuesta.status.mockReturnValue(respuesta);
  });

  afterEach(() => jest.restoreAllMocks());

  const llamar = (accion: Accion | 'updateMe', peticion: object) =>
    controlador[accion](peticion as Request, respuesta as unknown as Response);

  it.each(accionesConId)('$caso $accion sin id → 400 "El ID es requerido"', async (fila) => {
    const buscar = jest.spyOn(User, 'findById');

    await llamar(fila['accion'] as Accion, { params: {}, body: {} });

    expect(respuesta.status).toHaveBeenCalledWith(400);
    expect(respuesta.json).toHaveBeenCalledWith({
      success: false,
      message: 'El ID es requerido',
    });
    expect(buscar).not.toHaveBeenCalled();
  });

  it.each(accionesUsuarioInexistente)(
    '$caso $accion con un id que no existe → 404 "User no encontrado"',
    async (fila) => {
      // findById se espera directo o con .select(); findByIdAndDelete se espera directo
      const sinUsuario = Object.assign(Promise.resolve(null), {
        select: () => Promise.resolve(null),
      });
      jest.spyOn(User, 'findById').mockReturnValue(sinUsuario as never);
      jest.spyOn(User, 'findByIdAndDelete').mockResolvedValue(null as never);

      await llamar(fila['accion'] as Accion, { params: { id: 'inexistente' }, body: {} });

      expect(respuesta.status).toHaveBeenCalledWith(404);
      expect(respuesta.json).toHaveBeenCalledWith({
        success: false,
        message: 'User no encontrado',
      });
    },
  );

  it('un id que llega como lista usa el primer valor', async () => {
    const buscar = jest.spyOn(User, 'findById').mockResolvedValue(null as never);

    await llamar('getUserById', { params: { id: ['id-1', 'id-2'] } });

    expect(buscar).toHaveBeenCalledWith('id-1');
    expect(respuesta.status).toHaveBeenCalledWith(404);
  });

  it('el perfil propio de un usuario que ya no existe → 404', async () => {
    jest.spyOn(User, 'findByIdAndUpdate').mockResolvedValue(null as never);

    await llamar('updateMe', { Usuario: { id: 'borrado' }, body: { name: 'Nadie' } });

    expect(respuesta.status).toHaveBeenCalledWith(404);
    expect(respuesta.json).toHaveBeenCalledWith({
      success: false,
      message: 'User no encontrado',
    });
  });
});
