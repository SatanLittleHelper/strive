// Юнит-спека селектора e2e-спек (тест-план 2026-12-08-ci-affected-tests-nightly-tests, U1–U15).
// Запуск: node --test apps/web-e2e/e2e-affected.test.mjs (шаг CI в test-and-lint).
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { after, before, describe, it } from 'node:test';
import { buildPool, selectAffectedSpecs } from './e2e-affected.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const cli = path.join(here, 'e2e-affected.mjs');

const ALL_NAMES = [
  'app.spec.ts',
  'app.fullstack.spec.ts',
  'history.spec.ts',
  'history.fullstack.spec.ts',
  'session.history.visual.spec.ts',
  'session.history.visual.fast.spec.ts',
  'session.progress.spec.ts',
  'session.progress.fullstack.spec.ts',
];

const S = (name) => `apps/web-e2e/src/${name}`;
const CI_POOL = buildPool(ALL_NAMES, 'ci');
const HOOK_POOL = buildPool(ALL_NAMES, 'hook');

describe('buildPool', () => {
  it('U14: ci-пул без *.visual.fast, с fullstack и медленной visual', () => {
    assert.deepEqual(CI_POOL, [
      S('app.fullstack.spec.ts'),
      S('app.spec.ts'),
      S('history.fullstack.spec.ts'),
      S('history.spec.ts'),
      S('session.history.visual.spec.ts'),
      S('session.progress.fullstack.spec.ts'),
      S('session.progress.spec.ts'),
    ]);
  });

  it('U15: пул хука без fullstack, с visual обоих видов', () => {
    assert.deepEqual(HOOK_POOL, [
      S('app.spec.ts'),
      S('history.spec.ts'),
      S('session.history.visual.fast.spec.ts'),
      S('session.history.visual.spec.ts'),
      S('session.progress.spec.ts'),
    ]);
  });
});

describe('selectAffectedSpecs', () => {
  it('U1: изменённая спека из пула форсируется одна', () => {
    assert.deepEqual(selectAffectedSpecs({ changedFiles: [S('history.spec.ts')], pool: CI_POOL }), {
      specs: [S('history.spec.ts')],
    });
  });

  it('U2: изменённой спеки нет в пуле хука — штатный skip', () => {
    assert.deepEqual(
      selectAffectedSpecs({ changedFiles: [S('app.fullstack.spec.ts')], pool: HOOK_POOL }),
      { skip: 'затронутые спеки не найдены' },
    );
  });

  it('U3: каталог фичи web тянет спекы с префиксом фичи, включая её fullstack', () => {
    assert.deepEqual(
      selectAffectedSpecs({
        changedFiles: ['apps/web/src/app/history/components/list.ts'],
        pool: CI_POOL,
      }),
      { specs: [S('history.fullstack.spec.ts'), S('history.spec.ts')] },
    );
  });

  it('U4: web вне известного каталога фичи — глобальный пул', () => {
    assert.deepEqual(
      selectAffectedSpecs({
        changedFiles: ['apps/web/src/app/shared/some-widget.ts'],
        pool: CI_POOL,
      }),
      { specs: [...CI_POOL] },
    );
  });

  it('U5: правка api тянет все fullstack-спеки пула (все три, не первую)', () => {
    assert.deepEqual(
      selectAffectedSpecs({
        changedFiles: ['apps/api/src/app/health/health.controller.ts'],
        pool: CI_POOL,
      }),
      {
        specs: [
          S('app.fullstack.spec.ts'),
          S('history.fullstack.spec.ts'),
          S('session.progress.fullstack.spec.ts'),
        ],
      },
    );
  });

  it('U6: правка api в пуле хука — skip (полный/contract-прогон за CI)', () => {
    assert.deepEqual(
      selectAffectedSpecs({
        changedFiles: ['apps/api/src/app/health/health.controller.ts'],
        pool: HOOK_POOL,
      }),
      { skip: 'затронутые спеки не найдены' },
    );
  });

  it('U7: libs — глобальный пул', () => {
    assert.deepEqual(
      selectAffectedSpecs({
        changedFiles: ['libs/api-interfaces/src/workout.types.ts'],
        pool: CI_POOL,
      }),
      { specs: [...CI_POOL] },
    );
  });

  it('U8: support — глобальный пул', () => {
    assert.deepEqual(
      selectAffectedSpecs({
        changedFiles: ['apps/web-e2e/src/support/session.fixtures.ts'],
        pool: CI_POOL,
      }),
      { specs: [...CI_POOL] },
    );
  });

  it('U9: нет изменений в web/api/e2e/libs — skip', () => {
    assert.deepEqual(
      selectAffectedSpecs({ changedFiles: ['README.md', 'devops/nginx.conf'], pool: CI_POOL }),
      { skip: 'изменений в web/api/e2e/libs нет' },
    );
  });

  it('U10: пересечение правил не дублирует и сортирует', () => {
    assert.deepEqual(
      selectAffectedSpecs({
        changedFiles: ['apps/web-e2e/src/history.spec.ts', 'apps/web/src/app/history/x.ts'],
        pool: CI_POOL,
      }),
      { specs: [S('history.fullstack.spec.ts'), S('history.spec.ts')] },
    );
  });
});

describe('cli: ci-контракт (fail-closed)', () => {
  const fixture = path.join(tmpdir(), `e2e-affected-fixture-${process.pid}`);
  let mainSha = '';
  let branchSha = '';

  const git = (args) => {
    const r = spawnSync(
      'git',
      ['-c', 'user.name=test', '-c', 'user.email=test@example.com', ...args],
      { cwd: fixture, encoding: 'utf8' },
    );
    assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`);
    return r.stdout.trim();
  };

  before(() => {
    mkdirSync(fixture, { recursive: true });
    git(['init', '-b', 'main']);
    writeFileSync(path.join(fixture, 'README.md'), 'x\n');
    git(['add', '.']);
    git(['commit', '-m', 'init']);
    mainSha = git(['rev-parse', 'HEAD']);
    git(['checkout', '-b', 'feature']);
    writeFileSync(path.join(fixture, 'NOTES.md'), 'y\n');
    git(['add', '.']);
    git(['commit', '-m', 'notes']);
    branchSha = git(['rev-parse', 'HEAD']);
  });

  after(() => rmSync(fixture, { recursive: true, force: true }));

  const runCli = (env) =>
    spawnSync(process.execPath, [cli, 'ci'], {
      cwd: fixture,
      encoding: 'utf8',
      env: { ...process.env, ...env },
    });

  it('U11: пустой NX_BASE — ненулевой exit, пустой stdout, причина в stderr', () => {
    const r = runCli({ NX_BASE: '', NX_HEAD: branchSha });
    assert.notEqual(r.status, 0);
    assert.equal(r.stdout, '');
    assert.match(r.stderr, /NX_BASE/);
  });

  it('U12: легитимно пустой выбор — exit 0, пустой stdout', () => {
    const r = runCli({ NX_BASE: mainSha, NX_HEAD: branchSha });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout, '');
  });

  it('U13: битый NX_BASE (git diff падает) — ненулевой exit, пустой stdout', () => {
    const r = runCli({ NX_BASE: 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeef', NX_HEAD: branchSha });
    assert.notEqual(r.status, 0);
    assert.equal(r.stdout, '');
  });
});
