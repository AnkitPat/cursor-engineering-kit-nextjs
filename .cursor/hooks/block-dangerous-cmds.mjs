#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import process from 'node:process';

const GIT_WRITE = /\bgit\s+(commit|push|reset)\b/i;
const RM_RF = /\brm\s+(-[^\s]*r[^\s]*f|-[^\s]*f[^\s]*r)\b/;
const ENV_FILE = /(?:^|[\\/\s'"`=])(\.env(?:\.[A-Za-z0-9_.-]+)?)/g;

function deny(reason) {
  const body = {
    permission: 'deny',
    user_message: reason,
    agent_message: reason,
  };
  process.stdout.write(`${JSON.stringify(body)}\n`);
  process.stderr.write(`${reason}\n`);
  process.exit(2);
}

function allow() {
  process.stdout.write(`${JSON.stringify({ permission: 'allow' })}\n`);
  process.exit(0);
}

function collectHaystacks(payload) {
  const items = [];
  const push = (value) => {
    if (typeof value === 'string' && value.length > 0) items.push(value);
  };

  push(payload.command);
  push(payload.file_path);

  const input = payload.tool_input;
  if (input && typeof input === 'object') {
    push(input.command);
    push(input.path);
    push(input.file_path);
    push(input.target_file);
    push(input.targetFile);
    push(input.working_directory);
  } else if (typeof input === 'string') {
    push(input);
  }

  return items;
}

function envHit(text) {
  ENV_FILE.lastIndex = 0;
  let match = ENV_FILE.exec(text);
  while (match) {
    const name = match[1];
    if (name !== '.env.example') return name;
    match = ENV_FILE.exec(text);
  }
  return null;
}

function blockedReason(haystacks) {
  for (const text of haystacks) {
    const git = text.match(GIT_WRITE);
    if (git) {
      return `Blocked git ${git[1]} (${text}). The project hook forbids git commit, git push, and git reset.`;
    }
    if (RM_RF.test(text)) {
      return `Blocked recursive delete (${text}). The project hook forbids rm -rf / rm -fr.`;
    }
    const envName = envHit(text);
    if (envName) {
      return `Blocked access to ${envName}. Secret files matching .env* are not readable or writable by the agent (.env.example is allowed).`;
    }
  }
  return null;
}

let raw = '';
try {
  raw = readFileSync(0, 'utf8');
} catch (err) {
  deny(`Hook failed to read stdin: ${err instanceof Error ? err.message : String(err)}`);
}

let payload = {};
try {
  payload = raw.trim() ? JSON.parse(raw) : {};
} catch (err) {
  deny(`Hook received invalid JSON: ${err instanceof Error ? err.message : String(err)}`);
}

const reason = blockedReason(collectHaystacks(payload));
if (reason) deny(reason);
allow();
