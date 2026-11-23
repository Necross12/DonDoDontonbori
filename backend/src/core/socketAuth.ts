import type { JwtPayload } from 'jsonwebtoken';
import jwt from 'jsonwebtoken';
import type { Socket } from 'socket.io';
import { env } from '../config/env';
import User from '../models/user';

/** Middleware de Socket.IO: exige el JWT en handshake.auth.token (el mismo que usa la API REST). */
export async function socketAuth(socket: Socket, next: (error?: Error) => void): Promise<void> {
  const token: unknown = socket.handshake.auth?.token;
  if (typeof token !== 'string' || token === '') {
    next(new Error('Necesitas iniciar sesión.'));
    return;
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }) as JwtPayload & {
      tv?: number;
    };

    const user = await User.findById(payload.sub).select('+tokenVersion');
    if (!user || user.tokenVersion !== payload.tv || user.status !== 'active') {
      next(new Error('Tu sesión ya no es válida.'));
      return;
    }

    socket.data.userId = user.id;
    next();
  } catch {
    next(new Error('Token inválido o expirado.'));
  }
}
