#!/usr/bin/env node
// Экономный e2e на pre-push: только chromium и только спеки затронутых фич.
// Полный прогон (все браузеры + fullstack-спеки) остаётся в CI (.github/workflows/ci.yml).
// Без доступного Postgres API из webServer не поднимается, поэтому при недоступной БД e2e пропускаются.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';

const E2E_SRC = 'apps/web-e2e/src';
const DB_PROBE_TIMEOUT_MS = 1000;

// Каталог фичи apps/web/src/app/<каталог> → префикс имён спек в apps/web-e2e/src.
// Всё остальное в web/libs (общие компоненты, корневые файлы app.*, конфиг playwright,
// изменённый support/) считается затрагивающим любые спеки.
const FEATURE_PREFIXES = {
  history: 'history',
  home: 'home',
  sessions: 'session',
  'shared-session': 'shared',
  workouts: 'workouts',
  layout: 'layout',
};

function changedFiles() {
  const r = spawnSync('git', ['diff', '--name-only', 'origin/main...HEAD'], { encoding: 'utf8' });
  if (r.status !== 0) {
    throw new Error(`git diff не удался: ${r.stderr}`);
  }
  return r.stdout.split('\n').filter(Boolean);
}

function localSpecs() {
  return readdirSync(E2E_SRC)
    .filter((f) => f.endsWith('.spec.ts') && !f.includes('.fullstack.'))
    .map((f) => `${E2E_SRC}/${f}`);
}

function selectSpecs(changed) {
  const web = changed.filter(
    (f) =>
      f.startsWith('apps/web/') ||
      f.startsWith(`${E2E_SRC}/`) ||
      f === 'apps/web-e2e/playwright.config.mts' ||
      f.startsWith('libs/'),
  );
  if (web.length === 0) {
    return { skip: 'изменений в web/e2e/libs нет' };
  }
  const forced = new Set();
  let global = false;
  for (const f of web) {
    if (f.startsWith(`${E2E_SRC}/`) && f.endsWith('.spec.ts') && !f.includes('.fullstack.')) {
      forced.add(f);
      continue;
    }
    const feature = /^apps\/web\/src\/app\/([^/]+)\//.exec(f)?.[1];
    const prefix = feature === undefined ? undefined : FEATURE_PREFIXES[feature];
    if (prefix === undefined) {
      global = true;
    } else {
      for (const s of localSpecs()) {
        if (path.basename(s).startsWith(`${prefix}.`)) {
          forced.add(s);
        }
      }
    }
  }
  const specs = global ? localSpecs() : [...forced].sort();
  return specs.length === 0 ? { skip: 'затронутые спеки не найдены' } : { specs };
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

const selection = selectSpecs(changedFiles());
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
