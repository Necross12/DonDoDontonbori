// Genera src/environments/environment*.ts a partir del archivo .env (o de variables del sistema).
import 'dotenv/config';
import { writeFileSync } from 'node:fs';

const pick = (key, fallback) => (process.env[key] ?? '').trim() || fallback;
const quote = (value) => `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

const values = {
  apiUrl: pick('API_URL', 'http://localhost:3001'),
  authUrl: pick('AUTH_URL', 'http://localhost:3000'),
  realtimeUrl: pick('REALTIME_URL', 'http://localhost:3000'),
  googleClientId: pick('GOOGLE_CLIENT_ID', ''),
};

const render = (production) => `// ARCHIVO GENERADO por scripts/set-env.mjs desde .env. No editar a mano.
export const environment = {
  production: ${production},
  apiUrl: ${quote(values.apiUrl)},
  authUrl: ${quote(values.authUrl)},
  realtimeUrl: ${quote(values.realtimeUrl)},
  googleClientId: ${quote(values.googleClientId)},
};
`;

writeFileSync('src/environments/environment.ts', render(process.env.NODE_ENV === 'production'));
writeFileSync('src/environments/environment.development.ts', render(false));
console.log(`[set-env] realtimeUrl = ${values.realtimeUrl}`);