#!/usr/bin/env node
const { execSync } = require('node:child_process');
const { existsSync, chmodSync } = require('node:fs');
const { join } = require('node:path');

try {
  if (!existsSync(join(process.cwd(), '.git'))) {
    process.exit(0);
  }
  execSync('git config core.hooksPath .githooks', { stdio: 'inherit' });
  const hookPath = join(process.cwd(), '.githooks', 'pre-push');
  if (existsSync(hookPath)) {
    chmodSync(hookPath, 0o755);
  }
  console.log('[install-githooks] core.hooksPath -> .githooks');
} catch (err) {
  console.warn('[install-githooks] skipped:', err.message);
}
