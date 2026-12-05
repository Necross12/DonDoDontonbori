import { defineConfig, devices } from '@playwright/test';
import { defineBddProject } from 'playwright-bdd';

/**
 * Pruebas de aceptación:
 *  - test/aceptacion/**\/*.test.ts      pruebas de Playwright normales (proyecto "chromium")
 *  - test/aceptacion/**\/*.feature      escenarios Gherkin con playwright-bdd (proyecto "bdd");
 *    sus step definitions están en test/aceptacion/**\/pasos/*.ts. `npx bddgen` genera las
 *    pruebas en .features-gen/ antes de correr Playwright (lo hace `npm run test:playwright`).
 * See https://playwright.dev/docs/test-configuration.
 */

// El reporte HTML y las capturas se generan con `npm run test:docs` y en CI (no se suben al repo).
const documentar = process.env['npm_lifecycle_event'] === 'test:docs' || !!process.env['CI'];

export default defineConfig({
  // Capturas, trazas y resultados de cada prueba
  outputDir: './docs/capturas/playwright',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env['CI'],
  /* Retry on CI only */
  retries: process.env['CI'] ? 2 : 0,
  /* Un solo worker también en local: todas las pruebas comparten la API en memoria y las cuentas
     de prueba; si AUTH-11 cierra la sesión del lector mientras FAV-01 o NAV-02 la usan, el
     backend invalida ese token (tokenVersion) y la prueba falla al azar. */
  workers: 1,
  reporter: documentar
    ? [['list'], ['html', { outputFolder: './docs/playwright', open: 'never' }]]
    : 'list',
  use: {
    baseURL: 'http://localhost:4200',
    trace: 'on-first-retry',
    // Página completa, para que la evidencia muestre también los errores de arriba del formulario
    screenshot: { mode: documentar ? 'on' : 'only-on-failure', fullPage: true },
  },

  // Solo Chromium: las pruebas comparten la misma API en memoria, y cerrar sesión en un navegador
  // invalida el token de la misma cuenta en los demás.
  projects: [
    {
      name: 'chromium',
      testDir: './test/aceptacion',
      testMatch: '**/*.test.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      ...defineBddProject({
        name: 'bdd',
        features: 'test/aceptacion/**/*.feature',
        steps: 'test/aceptacion/**/pasos/*.ts',
        outputDir: '.features-gen',
        language: 'es',
      }),
      use: { ...devices['Desktop Chrome'] },
    },
  ],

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
