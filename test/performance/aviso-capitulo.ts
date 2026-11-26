// PERF-02 (RNF-02): tiempo desde que se publica un capítulo hasta que le llega el aviso a un seguidor.
// Requiere el entorno local: npx tsx test/performance/entorno.ts
// Uso: npx tsx test/performance/aviso-capitulo.ts
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { io, type Socket } from 'socket.io-client';

const API = 'http://localhost:3000';
const COMIC = 'absolute-batman';
const REPETICIONES = 20;
const LIMITE_MS = 500;
const ESPERA_MAXIMA_MS = 5000;

const usuarios: { email: string; password: string; role: string }[] = JSON.parse(
  readFileSync(join(__dirname, '../fixtures/usuarios.json'), 'utf8'),
).seed;

async function pedir(ruta: string, opciones: RequestInit) {
  const respuesta = await fetch(`${API}${ruta}`, opciones);
  if (!respuesta.ok) {
    throw new Error(`${ruta}: ${respuesta.status} ${await respuesta.text()}`);
  }
  return respuesta.json();
}

async function iniciarSesion(rol: string): Promise<string> {
  const { email, password } = usuarios.find((usuario) => usuario.role === rol)!;
  const sesion = await pedir('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return sesion.token;
}

const conectar = (token: string) =>
  new Promise<Socket>((listo, fallo) => {
    const socket = io(API, { auth: { token }, transports: ['websocket'] });
    socket.once('connect', () => listo(socket));
    socket.once('connect_error', fallo);
  });

/** Resuelve con la hora en que llega el aviso de ese capítulo. */
const esperarAviso = (socket: Socket, capitulo: number) =>
  new Promise<number>((listo, fallo) => {
    const limite = setTimeout(
      () => fallo(new Error(`No llegó el aviso del capítulo ${capitulo}.`)),
      ESPERA_MAXIMA_MS,
    );
    const alLlegar = (aviso: { payload: { chapterNumber: number } }) => {
      if (aviso.payload.chapterNumber !== capitulo) return;
      const llegada = performance.now();
      clearTimeout(limite);
      socket.off('notification:new', alLlegar);
      listo(llegada);
    };
    socket.on('notification:new', alLlegar);
  });

async function medir(socket: Socket, publicador: string, capitulo: number): Promise<number> {
  const formulario = new FormData();
  formulario.append('number', String(capitulo));
  formulario.append('title', `Medición ${capitulo}`);
  formulario.append(
    'pdf',
    new Blob(['%PDF-1.4\n%%EOF'], { type: 'application/pdf' }),
    'medicion.pdf',
  );

  const aviso = esperarAviso(socket, capitulo);
  const inicio = performance.now();
  const [llegada] = await Promise.all([
    aviso,
    pedir(`/comics/${COMIC}/capitulos/pdf`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${publicador}` },
      body: formulario,
    }),
  ]);
  return llegada - inicio;
}

async function main(): Promise<void> {
  // El admin puede publicar en cualquier cómic; el lector lo sigue.
  const publicador = await iniciarSesion('admin');
  const lector = await iniciarSesion('reader');
  await pedir(`/favorites/${COMIC}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${lector}` },
  });
  const socket = await conectar(lector);

  const primerCapitulo = Math.floor(Date.now() / 1000); // no repite números entre corridas
  const tiempos: number[] = [];
  try {
    for (let i = 0; i < REPETICIONES; i++) {
      tiempos.push(await medir(socket, publicador, primerCapitulo + i));
    }
  } finally {
    socket.close();
  }

  const orden = [...tiempos].sort((a, b) => a - b);
  const ms = (valor: number) => `${valor.toFixed(1)} ms`;
  const maximo = orden[orden.length - 1]!;
  console.log(`Avisos medidos: ${orden.length}`);
  console.log(`Promedio: ${ms(orden.reduce((suma, t) => suma + t, 0) / orden.length)}`);
  console.log(`P95: ${ms(orden[Math.ceil(orden.length * 0.95) - 1]!)}`);
  console.log(`Mínimo: ${ms(orden[0]!)}  Máximo: ${ms(maximo)}`);
  console.log(
    `RNF-02 (menos de ${LIMITE_MS} ms): ${maximo < LIMITE_MS ? 'CUMPLE' : 'NO CUMPLE'} en local`,
  );
}

void main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
