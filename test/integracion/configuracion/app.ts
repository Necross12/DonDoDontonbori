import express from 'express';
import { errorHandler, notFound } from '../../../backend/src/middleware/errorHandler';
import authRoutes from '../../../backend/src/routes/auth';
import comicRoutes from '../../../backend/src/routes/comics';
import favoriteRoutes from '../../../backend/src/routes/favorites';
import tagRoutes from '../../../backend/src/routes/tags';
import userRoutes from '../../../backend/src/routes/users';

/**
 * App de prueba con los routers y middlewares reales. No se importa backend/src/app.ts
 * porque al cargarse se conecta a la base de datos y abre el puerto.
 */
export function buildApp(): express.Express {
  const app = express();
  // Mismo límite que backend/src/app.ts: la portada viaja en base64 dentro del JSON
  app.use(express.json({ limit: '1mb' }));
  app.use('/auth', authRoutes);
  app.use('/users', userRoutes);
  app.use('/tags', tagRoutes);
  app.use('/comics', comicRoutes);
  app.use('/favorites', favoriteRoutes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
