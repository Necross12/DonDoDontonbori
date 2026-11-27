import http from 'node:http';
import type { AddressInfo } from 'node:net';

export interface RealApp {
  url: string;
  close: () => Promise<void>;
}

/**
 * Arranca backend/src/app.ts tal cual (API y Socket.IO) en un puerto libre. La prueba debe
 * simular `dataBase/mongodb` para que app.ts no abra otra conexión además de la de startDb().
 */
export async function startRealApp(): Promise<RealApp> {
  process.env['PORT'] = '0';
  const createServer = jest.spyOn(http, 'createServer');
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  await import('../../../backend/src/app');
  const server = createServer.mock.results[0]!.value as http.Server;

  if (!server.listening) await new Promise<void>((done) => server.once('listening', () => done()));

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: async () => {
      server.closeAllConnections();
      await new Promise((done) => server.close(done));
    },
  };
}
