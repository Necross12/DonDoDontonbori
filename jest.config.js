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
];
const umbral = { lines: 80, branches: 80, functions: 80, statements: 80 };

/** @type {import("jest").Config} **/
module.exports = {
  collectCoverageFrom: [
    ...archivosConUmbral,
    'src/app/pages/register/register.ts',
    // Sin umbral: dos de sus ramas (`?? ''` tras pop() y el respaldo dentro del catch) no se pueden alcanzar
    'src/app/shared/utils/file-name.ts',
    'backend/src/**/*.ts',
  ],
  coverageDirectory: '<rootDir>/docs/jest/cobertura',
  // Genera reportes de consola, HTML y lcov para consulta de cobertura.
  coverageReporters: ['text', 'html', 'lcovonly', 'json-summary'],
  coverageThreshold: Object.fromEntries(
    archivosConUmbral.map((archivo) => [`./${archivo}`, umbral]),
  ),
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
