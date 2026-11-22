#!/usr/bin/env node
import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const USAGE =
  'cursor-engineering-kit --profile <base|nextjs-app-router> --target <dir> [--dry-run] [--force]';

const VALID_PROFILES = new Set(['base', 'nextjs-app-router']);

const KIT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PROFILES_DIR = path.join(KIT_ROOT, 'profiles');

function fail(message, code = 1) {
  process.stderr.write(`error: ${message}\n${USAGE}\n`);
  process.exit(code);
}

function parseArgs(argv) {
  const opts = {
    profile: 'nextjs-app-router',
    target: process.cwd(),
    dryRun: false,
    force: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
      continue;
    }
    if (arg === '--dry-run') {
      opts.dryRun = true;
      continue;
    }
    if (arg === '--force') {
      opts.force = true;
      continue;
    }
    if (arg === '--profile' || arg === '--target') {
      const value = argv[i + 1];
      if (!value || value.startsWith('--')) {
        fail(`${arg} requires a value`);
      }
      i += 1;
      if (arg === '--profile') opts.profile = value;
      else opts.target = path.resolve(value);
      continue;
    }
    fail(`Unknown flag: ${arg}`);
  }

  return opts;
}

function layersFor(profile) {
  if (profile === 'base') return ['base'];
  if (profile === 'nextjs-app-router') return ['base', 'nextjs-app-router'];
  return null;
}

function walkFiles(dir, base = dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(abs, base, out);
    } else if (entry.isFile()) {
      out.push(path.relative(base, abs));
    }
  }
  return out;
}

function toPosix(rel) {
  return rel.split(path.sep).join('/');
}

function collectPlan(profile) {
  const layers = layersFor(profile);
  const plan = new Map();
  for (const layer of layers) {
    const root = path.join(PROFILES_DIR, layer);
    if (!existsSync(root) || !statSync(root).isDirectory()) {
      fail(`Profile layer missing: ${layer} (${root})`);
    }
    for (const rel of walkFiles(root)) {
      plan.set(toPosix(rel), path.join(root, rel));
    }
  }
  return plan;
}

function printHelp() {
  process.stdout.write(`cursor-engineering-kit — install Cursor Agent Harness files into a project

${USAGE}

Options:
  --profile <name>   base | nextjs-app-router (default: nextjs-app-router)
  --target <dir>     destination project root (default: current working directory)
  --dry-run          print planned file operations without writing
  --force            overwrite existing files (default: skip with a warning)
  -h, --help         show this help

nextjs-app-router layers the Next.js overlay on top of base.
`);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    process.exit(0);
  }
  if (!VALID_PROFILES.has(opts.profile)) {
    fail(`Invalid profile "${opts.profile}". Use base or nextjs-app-router`);
  }

  const plan = collectPlan(opts.profile);
  const entries = [...plan.entries()].sort(([a], [b]) => a.localeCompare(b));

  const copied = [];
  const skipped = [];
  const overwritten = [];
  const planned = [];

  process.stdout.write(
    `cursor-engineering-kit  profile=${opts.profile}  target=${opts.target}${opts.dryRun ? '  dry-run' : ''}\n\n`,
  );

  for (const [rel, src] of entries) {
    const dest = path.join(opts.target, rel);
    const exists = existsSync(dest);
    let action = 'COPY';
    if (exists && opts.force) action = 'OVERWRITE';
    else if (exists) action = 'SKIP';

    process.stdout.write(`${action.padEnd(10)} ${rel}\n`);

    if (action === 'SKIP') {
      process.stderr.write(`warning: exists, skipping ${rel} (pass --force to overwrite)\n`);
      skipped.push(rel);
      continue;
    }

    if (opts.dryRun) {
      planned.push(rel);
      if (action === 'OVERWRITE') overwritten.push(rel);
      else copied.push(rel);
      continue;
    }

    mkdirSync(path.dirname(dest), { recursive: true });
    copyFileSync(src, dest);
    if (action === 'OVERWRITE') overwritten.push(rel);
    else copied.push(rel);
  }

  const written = opts.dryRun ? planned.length : copied.length + overwritten.length;
  process.stdout.write(`\nSummary
  files in profile: ${entries.length}
  ${opts.dryRun ? 'would copy' : 'copied'}:     ${copied.length}
  ${opts.dryRun ? 'would overwrite' : 'overwritten'}: ${overwritten.length}
  skipped:      ${skipped.length}
  applied:      ${written}
`);

  process.stdout.write(`
Next steps
  1. Reload the Cursor window so project rules, skills, commands, agents, and hooks load.
  2. Copy .cursor/mcp.json.example to .cursor/mcp.json only if you need MCP; keep values as \${env:NAME}.
  3. Type /plan in Agent chat, review the proposed file list, then approve before implementation.
`);
}

try {
  main();
} catch (err) {
  const message = err instanceof Error ? err.message : String(err);
  fail(message);
}
