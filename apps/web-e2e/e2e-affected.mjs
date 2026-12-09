#!/usr/bin/env node
// Подбор e2e-спек, затронутых диффом, — общий код pre-push-хука и GitHub Actions
// (спека docs/superpowers/specs/2026-12-08-ci-affected-tests-nightly-design.md).
// Режимы отличаются только пулом: хук — без fullstack-спек (локально им нужна живая БД,
// полный прогон за CI), ci — без *.visual.fast.spec.ts (симметрично testIgnore
// playwright.config.mts). Отличие поведения хука от прежнего одно: прямая правка
// fullstack-спекы теперь skip, а не глобальный прогон (её проверяет CI).
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const E2E_SRC = 'apps/web-e2e/src';
// пул читаем относительно модуля, а не cwd — CLI запускается и из-под тестовой фикстуры
const srcDir = fileURLToPath(new URL('./src', import.meta.url));

// Каталог фичи apps/web/src/app/<каталог> → префикс имён спек.
// Всё остальное в web/api/libs (общие компоненты, корневые файлы app.*, конфиг playwright,
// изменённый support/) считается затрагивающим любые спеки.
const FEATURE_PREFIXES = {
  history: 'history',
  home: 'home',
  sessions: 'session',
  'shared-session': 'shared',
  workouts: 'workouts',
  layout: 'layout',
};

const VISUAL_FAST = /\.visual\.fast\.spec\.ts$/;
const FULLSTACK = /\.fullstack\.spec\.ts$/;

// Ключи — единственные допустимые режимы пула; неизвестный режим падает, а не молча даёт хуковый пул.
const POOL_EXCLUDES = { ci: VISUAL_FAST, hook: FULLSTACK };

export function buildPool(names, mode) {
  const exclude = POOL_EXCLUDES[mode];
  if (exclude === undefined) {
    throw new Error(`неизвестный режим пула: ${mode}`);
  }
  return names
    .filter((n) => n.endsWith('.spec.ts') && !exclude.test(n))
    .map((n) => `${E2E_SRC}/${n}`)
    .sort();
}

function readPool(mode) {
  return buildPool(readdirSync(srcDir), mode);
}

export function hookPool() {
  return readPool('hook');
}

export function selectAffectedSpecs({ changedFiles, pool }) {
  // Релевантность — тот же предикат, что был в хуке (web/, web-e2e/src/, playwright.config.mts,
  // libs/), плюс apps/api/ — ради правила api→fullstack (в пуле хука оно даёт пустку → skip, U6).
  const relevant = changedFiles.filter(
    (f) =>
      f.startsWith('apps/web/') ||
      f.startsWith('apps/api/') ||
      f.startsWith(`${E2E_SRC}/`) ||
      f === 'apps/web-e2e/playwright.config.mts' ||
      f.startsWith('libs/'),
  );
  if (relevant.length === 0) {
    return { skip: 'изменений в web/api/e2e/libs нет' };
  }
  const fullstackSpecs = pool.filter((s) => FULLSTACK.test(s));
  const forced = new Set();
  let global = false;
  for (const f of relevant) {
    if (f.startsWith('apps/api/')) {
      for (const s of fullstackSpecs) {
        forced.add(s);
      }
      continue;
    }
    if (f.startsWith(`${E2E_SRC}/`) && f.endsWith('.spec.ts')) {
      if (pool.includes(f)) {
        forced.add(f);
      }
      continue;
    }
    const feature = /^apps\/web\/src\/app\/([^/]+)\//.exec(f)?.[1];
    const prefix = feature === undefined ? undefined : FEATURE_PREFIXES[feature];
    if (prefix === undefined) {
      global = true;
    } else {
      for (const s of pool) {
        if (path.basename(s).startsWith(`${prefix}.`)) {
          forced.add(s);
        }
      }
    }
  }
  const specs = global ? [...pool] : [...forced].sort();
  return specs.length === 0 ? { skip: 'затронутые спеки не найдены' } : { specs };
}

if (process.argv[2] === 'ci') {
  try {
    const base = process.env['NX_BASE'] ?? '';
    const head = process.env['NX_HEAD'] ?? '';
    if (base === '' || head === '') {
      throw new Error(
        `NX_BASE/NX_HEAD не заданы (шаг set-affected-base): base='${base}' head='${head}'`,
      );
    }
    const out = execFileSync('git', ['diff', '--name-only', base, head], { encoding: 'utf8' });
    const selection = selectAffectedSpecs({
      changedFiles: out.split('\n').filter(Boolean),
      pool: readPool('ci'),
    });
    if (selection.skip !== undefined) {
      console.error(`e2e-affected: пропуск — ${selection.skip}`);
    } else {
      console.log(selection.specs.join('\n'));
    }
  } catch (error) {
    console.error(`e2e-affected: ошибка — ${error.message}`);
    process.exitCode = 1;
  }
}
