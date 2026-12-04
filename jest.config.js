/** @type {import('jest').Config} */
module.exports = {
  preset: 'jest-expo/android',
  globalSetup: '<rootDir>/jest.global-setup.js',
  moduleNameMapper: { '^@/assets/(.*)$': '<rootDir>/assets/$1', '^@/(.*)$': '<rootDir>/src/$1' },
  testPathIgnorePatterns: ['/node_modules/', '/docs/', '/tools/'],
  collectCoverageFrom: [
    '!**/__fixtures__/**',
    'src/domain/**/*.ts',
    'src/splash/**/*.ts',
    'src/catalog/**/*.ts',
    '!**/*.test.ts',
  ],
};
