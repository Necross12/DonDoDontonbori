// Jest corre dos proyectos: test/unitarias (Angular con JIT) y test/integracion (API con Supertest).
// Las pruebas de aceptación (test/aceptacion) son de Playwright y no las toma Jest.
const { createDefaultPreset } = require('ts-jest');

const ignorarAvisoDeIsolatedModules = { ignoreCodes: [151002] };

// Archivos de la app que cubren las unitarias, cada uno con al menos 80 % (KAN-82).
const archivosConUmbral = [
  'src/app/shared/directives/has-role/has-role.ts',
  'src/app/shared/guards/permission-guard.ts',
  'src/app/shared/guards/guest-guard.ts',
  'src/app/shared/guards/pending-changes-guard.ts',
  'src/app/shared/services/favorites-services.ts',
  'src/app/pages/comics/favorites/favorites.ts',
  'src/app/pages/not-found/not-found.ts',
  'src/app/pages/forbidden/forbidden/forbidden.ts',
  // M4 · Panel de cómics y tags (Diego Gómez)
  'src/app/pages/admin/comic-form/comic-form.ts',
  'src/app/shared/validators/form-validators.ts',
  'src/app/shared/validators/comic-validators.ts',
  'src/app/shared/services/tag-services.ts',
  'backend/src/controllers/comicController.ts',
  'backend/src/controllers/tagController.ts',
  'backend/src/validators/schemas.ts',
  // M3 · Detalle y lector (Carlos Olmedo, KAN-67)
  'src/app/pages/comics/detail/detail.ts',
  'src/app/pages/comics/reader/reader.ts',
  'src/app/shared/components/chapter-item/chapter-item.ts',
  'src/app/shared/components/pdf-viewer/pdf-viewer.ts',
  'src/app/shared/models/comic.ts',
  'src/app/shared/models/chapter.ts',
  'src/app/shared/models/involved/involved.ts',
  'src/app/shared/api/comic.mapper.ts',
  'src/app/shared/utils/load-resource.ts',
  //Catalogo y Busqueda
  'src/app/shared/services/search-services.ts',
  'src/app/shared/services/comic-store.ts',
  'src/app/shared/utils/paginate.ts',
  'src/app/shared/utils/slugify.ts',
  // Optimización de la Entrega 5 (preconnect a la API)
  'src/app/shared/utils/preconnect.ts',
];
const umbral = { lines: 80, branches: 80, functions: 80, statements: 80 };

const archivosCore = [
  'src/app/shared/services/auth/auth.ts',
  'src/app/shared/services/session.ts',
  'src/app/shared/services/permissions.ts',
  'src/app/shared/services/files/file-service.ts',
  'src/app/interceptors/auth-interceptor.ts',
  'src/app/shared/api/error-interceptor.ts',
];
const umbralCore = { lines: 60, branches: 60, functions: 60, statements: 60 };

// M1 · Autenticación y usuarios (KAN-65): componente crítico, al menos 90 % según la estrategia.
const archivosAutenticacion = [
  'backend/src/controllers/authController.ts',
  'backend/src/controllers/userController.ts',
  'backend/src/middleware/checkToken.ts',
  'backend/src/middleware/requireRole.ts',
  'backend/src/middleware/rateLimit.ts',
  'backend/src/routes/auth.ts',
  'backend/src/routes/users.ts',
];
const umbralAutenticacion = { lines: 90, branches: 90, functions: 90, statements: 90 };

/** @type {import("jest").Config} **/
module.exports = {
  collectCoverageFrom: [
    ...archivosConUmbral,
    ...archivosCore,
    'src/app/pages/register/register.ts',
    // Sin umbral: dos de sus ramas (`?? ''` tras pop() y el respaldo dentro del catch) no se pueden alcanzar
    'src/app/shared/utils/file-name.ts',
    'backend/src/**/*.ts',
  ],
  coverageDirectory: '<rootDir>/docs/jest/cobertura',
  // Genera reportes de consola, HTML, lcov (docs/jest/cobertura/lcov.info para SonarQube) y resumen JSON.
  coverageReporters: ['text', 'html', 'lcovonly', 'json-summary'],
  coverageThreshold: Object.fromEntries([
    ...archivosConUmbral.map((archivo) => [`./${archivo}`, umbral]),
    ...archivosCore.map((archivo) => [`./${archivo}`, umbralCore]),
    ...archivosAutenticacion.map((archivo) => [`./${archivo}`, umbralAutenticacion]),
  ]),
  projects: [
    {
      displayName: 'unitarias',
      testEnvironment: 'node',
      roots: ['<rootDir>/test/unitarias'],
      testMatch: ['**/*.test.ts'],
      setupFilesAfterEnv: ['<rootDir>/test/unitarias/configuracion/setup.ts'],
      moduleFileExtensions: ['ts', 'mjs', 'js', 'json', 'node'],
      transform: {
        '^.+\\.(ts|mjs)$': [
          'ts-jest',
          {
            tsconfig: '<rootDir>/tsconfig.unit.json',
            diagnostics: ignorarAvisoDeIsolatedModules,
            astTransformers: { before: ['<rootDir>/test/unitarias/configuracion/angular-jit.cts'] },
          },
        ],
      },
      transformIgnorePatterns: ['/node_modules/(?!.*\\.mjs$)'],
    },
    {
      displayName: 'integracion',
      testEnvironment: 'node',
      roots: ['<rootDir>/test/integracion'],
      testMatch: ['**/*.test.ts'],
      transform: {
        ...createDefaultPreset({
          tsconfig: '<rootDir>/tsconfig.test.json',
          diagnostics: ignorarAvisoDeIsolatedModules,
        }).transform,
      },
    },
  ],
};
