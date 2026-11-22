#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

let payload = {};
try {
  const raw = readFileSync(0, 'utf8');
  payload = raw.trim() ? JSON.parse(raw) : {};
} catch {
  process.stderr.write('post-edit-check: ignored invalid hook payload\n');
  process.exit(0);
}

const cwd = typeof payload.cwd === 'string' && payload.cwd.length > 0
  ? payload.cwd
  : process.cwd();
const tsconfig = path.join(cwd, 'tsconfig.json');

if (!existsSync(tsconfig)) {
  process.exit(0);
}

process.stderr.write(`post-edit-check: running npx tsc --noEmit in ${cwd}\n`);
spawnSync('npx', ['tsc', '--noEmit'], {
  cwd,
  stdio: 'inherit',
  env: process.env,
});

process.exit(0);
