// Abre el reporte HTML de cobertura de Jest (docs/jest/cobertura) en el navegador.
// Se genera con `npm run test:docs`.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

const reporte = resolve('docs/jest/cobertura/index.html');

if (!existsSync(reporte)) {
  console.error(`No existe ${reporte}. Genera el reporte primero con: npm run test:docs`);
  process.exit(1);
}

const comandos = {
  win32: ['cmd', ['/c', 'start', '""', reporte]],
  darwin: ['open', [reporte]],
};
const [comando, args] = comandos[process.platform] ?? ['xdg-open', [reporte]];

spawn(comando, args, { stdio: 'ignore', detached: true }).unref();
console.log(`Reporte de Jest abierto: ${reporte}`);
