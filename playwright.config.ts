import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas de aceptación: test/aceptacion/**\/*.test.ts
 * See https://playwright.dev/docs/test-configuration.
 */

// El reporte HTML y las capturas se generan con `npm run test:docs` y en CI (no se suben al repo).
const documentar = process.env['npm_lifecycle_event'] === 'test:docs' || !!process.env['CI'];

export default defineConfig({
  testDir: './test/aceptacion',
  testMatch: '**/*.test.ts',
  // Capturas, trazas y resultados de cada prueba
  outputDir: './docs/capturas/playwright',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env['CI'],
  /* Retry on CI only */
  retries: process.env['CI'] ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env['CI'] ? 1 : undefined,
  reporter: documentar
    ? [['list'], ['html', { outputFolder: './docs/playwright', open: 'never' }]]
    : 'list',
  use: {
    baseURL: 'http://localhost:4200',
    trace: 'on-first-retry',
    screenshot: documentar ? 'on' : 'only-on-failure',
  },

  // Solo Chromium: las pruebas comparten la misma API en memoria, y cerrar sesión en un navegador
  // invalida el token de la misma cuenta en los demás.
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],

  webServer: [
    {
      // API real con MongoDB en memoria y las cuentas de prueba; nunca la base de datos real
      command: 'npx tsx test/compartido/entorno-local.ts',
      port: 3000,
      reuseExistingServer: false,
      timeout: 180_000,
    },
    {
      command: 'npm run start',
      url: 'http://localhost:4200',
      reuseExistingServer: !process.env['CI'],
      timeout: 180_000,
    },
  ],
});
