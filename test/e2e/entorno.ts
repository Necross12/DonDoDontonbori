// API para las pruebas E2E: MongoDB en memoria con los usuarios y cómics de test/fixtures.
// Uso: npx tsx test/e2e/entorno.ts   (Ctrl+C para detenerlo)
// No usa la base de datos ni las credenciales del archivo .env.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { MongoMemoryServer } from 'mongodb-memory-server';

// Se definen antes de cargar el backend: dotenv no pisa las variables ya definidas.
Object.assign(process.env, {
  NODE_ENV: 'development',
  PORT: '3000',
  JWT_SECRET: 'secreto-solo-para-pruebas-e2e-0000000000',
  JWT_EXPIRES_IN: '2h',
  GOOGLE_CLIENT_ID: 'cliente-de-prueba',
  CORS_ORIGIN: 'http://localhost:4200',
  AWS_REGION: 'us-east-1',
  AWS_ACCESS_KEY_ID: 'sin-credenciales',
  AWS_SECRET_ACCESS_KEY: 'sin-credenciales',
  AWS_BUCKET_NAME: 'e2e-local',
  // El resto de lo que trae .env se deja vacío para que dotenv no lo cargue.
  PORT_API: '',
  GOOGLE_CLIENT_SECRET: '',
  GOOGLE_APPLICATION_CREDENTIALS: '',
  API_URL: '',
  AUTH_URL: '',
  REALTIME_URL: '',
});

const leerFixture = (nombre: string) =>
  JSON.parse(readFileSync(join(__dirname, '../fixtures', nombre), 'utf8'));

async function cargarDatos(): Promise<void> {
  const { default: User } = await import('../../backend/src/models/user');
  const { default: Comic } = await import('../../backend/src/models/comic');

  for (const { password, ...datos } of leerFixture('usuarios.json').seed) {
    const usuario = new User(datos);
    await usuario.setPassword(password);
    await usuario.save();
  }

  await Comic.insertMany(
    leerFixture('comics.json').map(({ id, ...comic }: { id: string }) => ({ ...comic, _id: id })),
  );
}

async function main(): Promise<void> {
  const mongo = await MongoMemoryServer.create();
  process.env['MONGO_URI'] = mongo.getUri('dondo_test');

  await import('../../backend/src/app');
  const { default: mongoose } = await import('mongoose');
  await mongoose.connection.asPromise();
  if (mongoose.connection.host !== '127.0.0.1') {
    throw new Error('La API no está usando la base en memoria; se detiene.');
  }

  await cargarDatos();
  console.log('Entorno E2E listo en http://localhost:3000');

  const detener = async () => {
    await mongoose.disconnect();
    await mongo.stop();
    process.exit(0);
  };
  process.on('SIGINT', () => void detener());
  process.on('SIGTERM', () => void detener());
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
