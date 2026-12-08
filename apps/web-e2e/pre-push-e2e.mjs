#!/usr/bin/env node
// Экономный e2e на pre-push: только chromium и только спекы затронутых фич.
// Подбор — общий код с CI (e2e-affected.mjs); пул хука без fullstack-спек, их проверяет CI.
// Полный прогон (все браузеры + fullstack) остаётся в CI. Без доступного Postgres API
// из webServer не поднимается, поэтому при недоступной БД e2e пропускаются.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import net from 'node:net';
import { hookPool, selectAffectedSpecs } from './e2e-affected.mjs';

const DB_PROBE_TIMEOUT_MS = 1000;

function changedFiles() {
  const r = spawnSync('git', ['diff', '--name-only', 'origin/main...HEAD'], { encoding: 'utf8' });
  if (r.status !== 0) {
    throw new Error(`git diff не удался: ${r.stderr}`);
  }
  return r.stdout.split('\n').filter(Boolean);
}

function dbPort() {
  if (!existsSync('.env')) {
    return 5432;
  }
  const m = /POSTGRES_PORT=(\d+)/.exec(readFileSync('.env', 'utf8'));
  return m === null ? 5432 : Number(m[1]);
}

function dbReachable(port) {
  return new Promise((resolve) => {
    const socket = net.connect({ host: '127.0.0.1', port });
    const finish = (ok) => {
      socket.destroy();
      resolve(ok);
    };
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
    setTimeout(() => finish(false), DB_PROBE_TIMEOUT_MS);
  });
}

const selection = selectAffectedSpecs({ changedFiles: changedFiles(), pool: hookPool() });
if (selection.skip !== undefined) {
  console.log(`e2e: пропускаю — ${selection.skip}`);
  process.exit(0);
}

if (!(await dbReachable(dbPort()))) {
  console.log(
    `e2e: пропускаю — Postgres на 127.0.0.1:${dbPort()} недоступен (запусти «make db-up»; полный прогон в CI)`,
  );
  process.exit(0);
}

console.log(`e2e: chromium, ${selection.specs.length} спек(и):`);
for (const s of selection.specs) {
  console.log(`  ${s}`);
}
const run = spawnSync(
  'npx',
  [
    'playwright',
    'test',
    '--config',
    'apps/web-e2e/playwright.config.mts',
    '--project=chromium',
    ...selection.specs,
  ],
  { stdio: 'inherit' },
);
process.exit(run.status ?? 1);
