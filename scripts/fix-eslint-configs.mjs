#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const files = execSync('find apps libs -name "eslint.config.cjs"', { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean);

const NEW_CONTENT = `const baseConfig = require('../../eslint.config.cjs');

module.exports = [
  ...baseConfig,
  {
    files: ['**/*.json'],
    rules: {
      '@nx/dependency-checks': [
        'error',
        { ignoredFiles: ['{projectRoot}/eslint.config.{js,cjs,mjs}'] },
      ],
    },
  },
];
`;

for (const f of files) {
  writeFileSync(f, NEW_CONTENT);
  console.log('updated', f);
}
console.log('updated', files.length, 'eslint configs');
