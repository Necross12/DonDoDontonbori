// Entorno local de pruebas (KAN-71): MongoDB en memoria + la API real en el puerto 3000.
// Lo usan las pruebas de rendimiento (JMeter) y las de aceptación (Playwright lo levanta solo).
// Uso manual: npx tsx test/compartido/entorno-local.ts   (Ctrl+C para detenerlo)
// No usa la base de datos ni las credenciales del archivo .env.
import { createServer } from 'node:net';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { comicsDePrueba, usuariosDePrueba } from './datos';

const PUERTO = 3000;
const COMICS_EXTRA = 100; // los datos de prueba traen 3; se añaden copias para dar volumen

// Se definen todas las variables antes de cargar el backend: dotenv no pisa las ya definidas.
Object.assign(process.env, {
  NODE_ENV: 'production',
  PORT: String(PUERTO),
  JWT_SECRET: 'secreto-solo-para-pruebas-de-rendimiento-00',
  JWT_EXPIRES_IN: '2h',
  GOOGLE_CLIENT_ID: 'cliente-de-prueba',
  CORS_ORIGIN: 'http://localhost:4200',
  AWS_REGION: 'us-east-1',
  AWS_ACCESS_KEY_ID: 'sin-credenciales',
  AWS_SECRET_ACCESS_KEY: 'sin-credenciales',
  AWS_BUCKET_NAME: 'rendimiento-local',
  // El resto de lo que trae .env se deja vacío para que dotenv no lo cargue.
  PORT_API: '',
  GOOGLE_CLIENT_SECRET: '',
  GOOGLE_APPLICATION_CREDENTIALS: '',
  API_URL: '',
  AUTH_URL: '',
  REALTIME_URL: '',
});

/** El login admite 20 intentos cada 15 min por IP; aquí se desactiva para poder medirlo. */
function desactivarLimiteDeLogin(): void {
  const id = require.resolve('express-rate-limit');
  const sinLimite = () => (_req: unknown, _res: unknown, next: () => void) => next();
  require.cache[id] = {
    id,
    filename: id,
    loaded: true,
    exports: { rateLimit: sinLimite },
  } as unknown as NodeJS.Module;
}

/** Publicar un capítulo sube el archivo a S3; aquí se sustituye por una subida que no sale a la red. */
function sustituirSubidaAS3(): void {
  const id = require.resolve('../../backend/src/config/s3');
  require.cache[id] = {
    id,
    filename: id,
    loaded: true,
    exports: {
      uploadObject: async (key: string) => `https://rendimiento-local.invalid/${key}`,
      deleteObject: async () => undefined,
    },
  } as unknown as NodeJS.Module;
}

const puertoLibre = () =>
  new Promise<void>((listo, fallo) => {
    const prueba = createServer()
      .once('error', () => fallo(new Error(`El puerto ${PUERTO} está ocupado.`)))
      .listen(PUERTO, () => prueba.close(() => listo()));
  });

async function cargarDatos(): Promise<number> {
  const { default: User } = await import('../../backend/src/models/user');
  const { default: Comic } = await import('../../backend/src/models/comic');

  const base = usuariosDePrueba().filter((usuario) => usuario.grupo === 'base');
  for (const { password, name, email, role, status } of base) {
    const usuario = new User({ name, email, role, status });
    await usuario.setPassword(password);
    await usuario.save();
  }

  const comics = comicsDePrueba().map(({ id, ...comic }) => ({ ...comic, _id: id }));
  const extra = Array.from({ length: COMICS_EXTRA }, (_, i) => {
    const numero = String(i + 1).padStart(3, '0');
    return { ...comics[i % comics.length], _id: `perf-${numero}`, title: `Perf ${numero}` };
  });
  await Comic.insertMany([...comics, ...extra]);

  // Un tag por cada género de los cómics de prueba: el formulario del panel pide al menos uno
  const { default: Tag } = await import('../../backend/src/models/tag');
  const generos = [...new Set(comics.flatMap((comic) => comic.genres))];
  await Tag.insertMany(generos.map((name) => ({ name })));
  return Comic.countDocuments();
}

async function main(): Promise<void> {
  await puertoLibre();
  const mongo = await MongoMemoryServer.create();
  process.env['MONGO_URI'] = mongo.getUri('dondo_rendimiento');

  desactivarLimiteDeLogin();
  sustituirSubidaAS3();
  await import('../../backend/src/app');
  await mongoose.connection.asPromise();
  if (mongoose.connection.host !== '127.0.0.1') {
    throw new Error('La API no está usando la base en memoria; se detiene.');
  }

  const comics = await cargarDatos();
  console.log(
    `Entorno listo en http://localhost:${PUERTO} con ${comics} cómics (pid ${process.pid})`,
  );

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
