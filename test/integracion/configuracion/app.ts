import express from 'express';
import { errorHandler, notFound } from '../../../backend/src/middleware/errorHandler';
import authRoutes from '../../../backend/src/routes/auth';
import comicRoutes from '../../../backend/src/routes/comics';
import favoriteRoutes from '../../../backend/src/routes/favorites';
import userRoutes from '../../../backend/src/routes/users';

/**
 * App de prueba con los routers y middlewares reales. No se importa backend/src/app.ts
 * porque al cargarse se conecta a la base de datos y abre el puerto.
 */
export function buildApp(): express.Express {
  const app = express();
  app.use(express.json());
  app.use('/auth', authRoutes);
  app.use('/users', userRoutes);
  app.use('/comics', comicRoutes);
  app.use('/favorites', favoriteRoutes);
  app.use(notFound);
  app.use(errorHandler);
  return app;
}
