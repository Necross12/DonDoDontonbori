import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';

let server: MongoMemoryServer;

/** Una instancia de MongoDB en memoria por suite, con las mismas opciones que producción. */
export async function startDb(): Promise<void> {
  server = await MongoMemoryServer.create();
  mongoose.set('sanitizeFilter', true);
  mongoose.set('strictQuery', true);
  await mongoose.connect(server.getUri());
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
