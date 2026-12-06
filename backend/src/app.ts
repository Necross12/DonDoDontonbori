import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { createServer } from 'node:http';
import { Server as SocketServer } from 'socket.io';
import { env } from './config/env';
import { errorHandler, notFound } from './middleware/errorHandler';
import authRoutes from './routes/auth';
import comicRoutes from './routes/comics';
import favoriteRoutes from './routes/favorites';
import notificationRoutes from './routes/notifications';
import tagRoutes from './routes/tags';
import userRoutes from './routes/users';
import { connectDB } from './dataBase/mongodb';
import { setIO } from './core/soket';
import { socketAuth } from './core/socketAuth';

const app = express();
const httpServer = createServer(app);
const io = new SocketServer(httpServer, {
  cors: {
    origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    methods: ['GET', 'POST'],
  },
});
setIO(io);

io.use((socket, next) => {
  void socketAuth(socket, next);
});

io.on('connection', (socket) => {
  // sala propia para los avisos dirigidos a este usuario (el id lo puso socketAuth)
  void socket.join(`user:${String(socket.data.userId)}`);

  socket.on('comic:join', (comicId: unknown) => {
    if (typeof comicId !== 'string' || comicId.trim() === '') return;

    const roomId = `comic:${comicId}`;
    socket.join(roomId);

    const count = io.sockets.adapter.rooms.get(roomId)?.size ?? 0;
    io.to(roomId).emit('comic:viewers', { count });
  });

  socket.on('comic:leave', (comicId: unknown) => {
    if (typeof comicId !== 'string' || comicId.trim() === '') return;

    const roomId = `comic:${comicId}`;
    socket.leave(roomId);

    const count = io.sockets.adapter.rooms.get(roomId)?.size ?? 0;
    io.to(roomId).emit('comic:viewers', { count });
  });

  socket.on('disconnecting', () => {
    for (const roomId of socket.rooms) {
      if (!roomId.startsWith('comic:')) continue;

      queueMicrotask(() => {
        const count = io.sockets.adapter.rooms.get(roomId)?.size ?? 0;
        io.to(roomId).emit('comic:viewers', { count });
      });
    }
  });
});

app.disable('x-powered-by');
// Detrás de un proxy (Render) req.ip sería la del proxy; con esto se toma la IP real del cliente
if (env.TRUST_PROXY > 0) app.set('trust proxy', env.TRUST_PROXY);
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()),
    // PUT: reemplazar una página de un capítulo (PUT /comics/:id/capitulos/:n/paginas/:i)
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);

// 1 MB: alcanza para la portada comprimida que manda el formulario (hasta que exista S3)
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true });
});

app.use('/auth', authRoutes);
app.use('/users', userRoutes);
app.use('/tags', tagRoutes);
app.use('/comics', comicRoutes);
app.use('/favorites', favoriteRoutes);
app.use('/notifications', notificationRoutes);

app.use(notFound);
app.use(errorHandler);

const start = async (): Promise<void> => {
  await connectDB();
  httpServer.listen(env.PORT, () => {
    console.log(`Aplicación corriendo en http://localhost:${env.PORT}`);
    console.log(`🎵Viva yo, mi ma y gon, turururururu🎶`);
  });
};

void start().catch((error: unknown) => {
  console.error('No se pudo iniciar la aplicación:', error);
  process.exitCode = 1;
});
