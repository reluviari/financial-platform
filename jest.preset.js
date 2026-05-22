const nxPreset = require('@nx/jest/preset').default;

module.exports = {
  ...nxPreset,
  testTimeout: 10000,
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.{spec,test}.{ts,tsx}',
    '!src/main.ts',
    '!src/**/index.ts',
  ],
};
