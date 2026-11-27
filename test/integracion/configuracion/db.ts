import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import os from 'node:os';

let server: MongoMemoryServer;

/** Una instancia de MongoDB en memoria por suite, con las mismas opciones que producción. */
export async function startDb(): Promise<void> {
  server = await MongoMemoryServer.create();
  mongoose.set('sanitizeFilter', true);
  mongoose.set('strictQuery', true);
  // El driver carga `os` con import() dinámico, que Jest no permite: se le pasa ya cargado
  await mongoose.connect(server.getUri(), { runtimeAdapters: { os } });
  // Sin esto los índices únicos podrían no existir todavía en la primera prueba
  await Promise.all(Object.values(mongoose.models).map((model) => model.init()));
}

export async function clearDb(): Promise<void> {
  await Promise.all(
    Object.values(mongoose.connection.collections).map((collection) => collection.deleteMany({})),
  );
}

export async function stopDb(): Promise<void> {
  await mongoose.disconnect();
  await server.stop();
}
