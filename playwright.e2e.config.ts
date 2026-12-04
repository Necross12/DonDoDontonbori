import { defineConfig, devices } from '@playwright/test';
import { config } from 'dotenv';

// Solo carga .env.e2e si existe; en CI las variables llegan de GitHub Secrets.
config({ path: '.env.e2e', quiet: true });

const baseURL = process.env['E2E_BASE_URL'];
if (!baseURL) throw new Error('Falta E2E_BASE_URL. Copia .env.e2e.example a .env.e2e y llénalo.');

/**
 * e2e contra la API real. No hay webServer: la aplicación y la API ya deben estar disponibles.
 * `setup` inicia sesión por la API una vez por rol y guarda el estado (storageState).
 */
export default defineConfig({
  testDir: './test/e2e',
  outputDir: './test-results/e2e',
  reporter: [['list'], ['html', { outputFolder: 'docs/e2e-report', open: 'never' }]],
  fullyParallel: true,
  retries: 1,
  timeout: 90_000,
  expect: { timeout: 20_000 },
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/, timeout: 150_000 },
    {
      name: 'e2e',
      testMatch: /\.e2e\.ts$/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
