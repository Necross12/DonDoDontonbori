/*
CORS de la API real (backend/src/app.ts): el frontend vive en otro dominio, así que el navegador
pregunta antes (preflight OPTIONS) si puede usar cada método. Si un método falta en la lista,
la petición nunca sale del navegador aunque la ruta exista. Pasó con PUT, que usa "Reemplazar
página" (PUT /comics/:id/capitulos/:n/paginas/:i).
*/
import '../configuracion/env';
import request from 'supertest';
import { startRealApp, type RealApp } from '../configuracion/realApp';

// No hace falta base de datos: el preflight se responde antes de llegar a las rutas
jest.mock('../../../backend/src/dataBase/mongodb', () => ({ connectDB: async () => undefined }));

const ORIGEN = 'http://localhost:4200';
const RUTA = '/comics/absolute-batman/capitulos/1/paginas/0';

let app: RealApp;

beforeAll(async () => {
  app = await startRealApp();
}, 60_000);

afterAll(() => app.close());

describe('CORS de la API', () => {
  it.each(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'])(
    'el navegador puede usar %s desde el frontend',
    async (metodo) => {
      const res = await request(app.url)
        .options(RUTA)
        .set('Origin', ORIGEN)
        .set('Access-Control-Request-Method', metodo);

      expect(res.status).toBe(204);
      expect(res.headers['access-control-allow-origin']).toBe(ORIGEN);
      expect(res.headers['access-control-allow-methods']?.split(',')).toContain(metodo);
    },
  );
});
