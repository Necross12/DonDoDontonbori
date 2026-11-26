import type { Server as SocketServer } from 'socket.io';

/*
    Punto único para que otros módulos (ej. chapterController) emitan eventos por socket
    sin importar app.ts directamente (evita una dependencia circular con las rutas).
*/

let io: SocketServer | null = null;

export function setIO(instance: SocketServer): void {
  io = instance;
}

export function emitToComic(comicId: string, event: string, payload: unknown): void {
  io?.to(`comic:${comicId}`).emit(event, payload);
}

/** Llega a todas las pestañas y dispositivos que ese usuario tenga conectados. */
export function emitToUser(userId: string, event: string, payload: unknown): void {
  io?.to(`user:${userId}`).emit(event, payload);
}

/** Cierra todas las conexiones de un usuario (cuenta suspendida). */
export function disconnectUser(userId: string): void {
  io?.in(`user:${userId}`).disconnectSockets(true);
}

/** Para eventos que le interesan a todos los conectados (catálogo, "Mis cómics"). */
export function emitToAll(event: string, payload: unknown): void {
  io?.emit(event, payload);
}
