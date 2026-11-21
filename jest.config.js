const { createDefaultPreset } = require('ts-jest');

const preset = createDefaultPreset({
  tsconfig: '<rootDir>/tsconfig.test.json',
  diagnostics: { ignoreCodes: [151002] },
});

/** @type {import("jest").Config} **/
module.exports = {
  testEnvironment: 'node',
  roots: ['<rootDir>/test'],
  transform: {
    ...preset.transform,
  },
  collectCoverageFrom: ['src/**/*.ts', '!src/app.ts'],
  coverageReporters: ['text', 'lcov'],
};
