import { randomUUID } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getDatabaseUrl } from '../test-support/index.js';

const MIGRATIONS_DIR = fileURLToPath(new URL('../../prisma/migrations/', import.meta.url));
const PUBLIC_DIR = fileURLToPath(new URL('../../../web/public/', import.meta.url));
const FIRST_STEP_MIGRATION = '20261228100000';
const DATABASE_NAME = `library_${randomUUID().replaceAll('-', '')}`;
const DEVICE_ID = randomUUID();
const EXTERNAL_SOURCES = ['everkinetic', 'exercises-dataset', 'fedb', 'longhaul', 'movekit', 'wger'];
const MIN_TRANSLATED_RECORDS = 800;
const MUSCLES = [
  'abdominals',
  'abductors',
  'adductors',
  'biceps',
  'calves',
  'chest',
  'forearms',
  'glutes',
  'hamstrings',
  'lats',
  'lower back',
  'middle back',
  'neck',
  'quadriceps',
  'shoulders',
  'traps',
  'triceps',
];
const EQUIPMENT = [
  'bands',
  'barbell',
  'body only',
  'cable',
  'dumbbell',
  'e-z curl bar',
  'exercise ball',
  'foam roll',
  'kettlebells',
  'machine',
  'medicine ball',
  'other',
];
const PREVIOUS_NAMES_EN: Record<string, string> = {
  'Разгибание ног сидя': 'Leg Extensions',
  'Ягодичный мост в тренажере': 'Machine Glute Bridge',
  'Жим ногами (широкая постановка ног)': 'sled 45° leg wide press',
  'Жим ногами горизонтальной платформы': 'Horizontal Leg Press',
  'Подъем на носки в тренажере сидя': 'Seated Calf Raise',
  'Подъем на носки со штангой сидя': 'Barbell Seated Calf Raise',
  'Сгибание ног лежа': 'Lying Leg Curls',
  'Разведение ног сидя': 'Thigh Abductor',
  'Сведение ног сидя': 'Thigh Adductor',
  Гиперэкстензия: 'Hyperextensions (Back Extensions)',
  'Гиперэкстензия на ягодицы': 'Glute Hyperextension',
  'Тяга рычажная прямым хватом снизу в тренажере': 'Leverage Iso Row',
  'Подтягивания в Гравитроне широким прямым хватом': 'assisted pull-up',
  'Пуловер на блоке с прямой ручкой стоя': 'Straight-Arm Pulldown',
  'Горизонтальная тяга блока сидя широким хватом': 'Seated Cable Rows',
  'Вертикальная тяга широким прямым хватом к груди': 'Wide-Grip Lat Pulldown',
  'Сгибание рук со штангой прямым хватом': 'Barbell Curl',
  'Сгибание рук с гантелями': 'Dumbbell Bicep Curl',
  'Сгибание рук с гантелями хватом "молот"': 'Hammer Curls',
  'Разведение рук в тренажере': 'Reverse Machine Flyes',
  'Сведение рук в тренажере': 'Butterfly',
  'Жим гантелей на наклонной (30°) скамье вверх': 'Incline Dumbbell Press',
  'Жим в рычажном тренажере': 'Leverage Chest Press',
  'Разгибание рук в блоке с веревками': 'Triceps Pushdown - Rope Attachment',
  'Разгибание в трицепс-машине': 'Machine Triceps Extension',
  'Махи гантелями в стороны стоя': 'Side Lateral Raise',
  'Французский жим с гантелями лежа': 'Lying Dumbbell Tricep Extension',
  'Скручивание лежа на наклонной скамье': 'Decline Crunch',
};

interface Source {
  source: string;
  id: string | null;
  license: string | null;
}

interface ExerciseRow {
  id: number;
  name: string;
  name_en: string;
  instructions_en: string[];
  instructions_ru: string[];
  primary_muscles: string[];
  secondary_muscles: string[];
  equipment: string | null;
  aliases: string[];
  images: string[];
  sources: Source[];
}

interface Snapshot {
  exercises: { id: number; name: string }[];
  sessions: unknown[];
  sets: unknown[];
}

function databaseUrl(name: string): string {
  const url = new URL(getDatabaseUrl());
  url.pathname = `/${name}`;

  return url.toString();
}

function normalizedName(name: string): string {
  const words = name.toLowerCase().match(/[a-z0-9°]+/g) ?? [];

  return words
    .filter((word) => !['the', 'a', 'an'].includes(word))
    .map((word) => (word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word))
    .sort()
    .join(' ');
}

function repeated(values: string[]): string[] {
  return values.filter((value, index) => values.indexOf(value) !== index);
}

async function runMigrations(client: pg.Client, matches: (name: string) => boolean): Promise<void> {
  const names = readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && matches(entry.name))
    .map((entry) => entry.name)
    .sort();

  for (const name of names) {
    await client.query(readFileSync(`${MIGRATIONS_DIR}${name}/migration.sql`, 'utf-8'));
  }
}

async function readSnapshot(client: pg.Client): Promise<Snapshot> {
  const exercises = await client.query<{ id: number; name: string }>(
    'SELECT id::int AS id, name FROM exercise ORDER BY id',
  );
  const sessions = await client.query(
    'SELECT id::int, workout_id::int, device_id, started_at, finished_at FROM workout_session ORDER BY id',
  );
  const sets = await client.query(
    `SELECT session_id::int, workout_exercise_id::int, set_number, weight, reps
     FROM set_result ORDER BY session_id, set_number`,
  );

  return { exercises: exercises.rows, sessions: sessions.rows, sets: sets.rows };
}

describe('Миграции библиотеки упражнений', () => {
  const state: { client?: pg.Client; before?: Snapshot; rows: ExerciseRow[] } = { rows: [] };

  function client(): pg.Client {
    if (state.client === undefined) {
      throw new Error('Клиент БД не создан');
    }

    return state.client;
  }

  async function onAdminDatabase(sql: string): Promise<void> {
    const admin = new pg.Client({ connectionString: getDatabaseUrl() });
    await admin.connect();
    await admin.query(sql);
    await admin.end();
  }

  beforeAll(async () => {
    await onAdminDatabase(`CREATE DATABASE ${DATABASE_NAME}`);
    state.client = new pg.Client({ connectionString: databaseUrl(DATABASE_NAME) });
    await state.client.connect();

    await runMigrations(client(), (name) => name < FIRST_STEP_MIGRATION);
    await client().query(
      `INSERT INTO workout_session (device_id, workout_id, finished_at)
       SELECT $1, min(id), now() FROM workout`,
      [DEVICE_ID],
    );
    await client().query(
      `INSERT INTO set_result (session_id, workout_exercise_id, set_number, weight, reps)
       SELECT s.id, (SELECT min(id) FROM workout_exercise WHERE workout_id = s.workout_id), n, 40, 10
       FROM workout_session s, generate_series(1, 2) n`,
    );
    state.before = await readSnapshot(client());

    await runMigrations(client(), (name) => name >= FIRST_STEP_MIGRATION);
    state.rows = (await client().query<ExerciseRow>('SELECT * FROM exercise ORDER BY id')).rows;
  });

  afterAll(async () => {
    await state.client?.end();
    await onAdminDatabase(`DROP DATABASE ${DATABASE_NAME}`);
  });

  it('[I1] содержит записи из каждого источника', () => {
    const sources = new Set(state.rows.flatMap((row) => row.sources.map((item) => item.source)));

    expect([...sources]).toEqual(expect.arrayContaining(EXTERNAL_SOURCES));
  });

  it('[I2] не повторяет английские названия без учёта регистра и порядка слов', () => {
    expect(repeated(state.rows.map((row) => normalizedName(row.name_en)))).toEqual([]);
  });

  it('[I3] даёт каждой записи своё русское название', () => {
    expect(state.rows.filter((row) => !/[а-яё]/i.test(row.name)).map((row) => row.name)).toEqual([]);
    expect(repeated(state.rows.map((row) => row.name.toLowerCase()))).toEqual([]);
  });

  it('[I4] хранит русское описание основной библиотеки вместе с английским', () => {
    const translated = state.rows.filter(
      (row) =>
        row.instructions_ru.length > 0 &&
        row.sources.some((item) => item.source === 'fedb' || item.source === 'exercises-dataset'),
    );

    expect(translated.filter((row) => row.instructions_en.length === 0).map((row) => row.name)).toEqual([]);
    expect(translated.length).toBeGreaterThanOrEqual(MIN_TRANSLATED_RECORDS);
  });

  it('[I5] использует только мышцы из словаря', () => {
    const values = new Set(state.rows.flatMap((row) => [...row.primary_muscles, ...row.secondary_muscles]));

    expect([...values].filter((value) => !MUSCLES.includes(value))).toEqual([]);
  });

  it('[I6] использует только оборудование из словаря', () => {
    const values = new Set(state.rows.flatMap((row) => (row.equipment === null ? [] : [row.equipment])));

    expect([...values].filter((value) => !EQUIPMENT.includes(value))).toEqual([]);
  });

  it('[I7] сохраняет названия объединённых записей синонимами', () => {
    const merged = state.rows.filter(
      (row) => new Set(row.sources.map((item) => item.source).filter((source) => source !== 'agent')).size > 1,
    );
    const selfAliased = state.rows.filter((row) =>
      row.aliases.some((alias) => alias.toLowerCase() === row.name_en.toLowerCase()),
    );

    expect(merged.some((row) => row.aliases.length > 0)).toBe(true);
    expect(selfAliased.map((row) => row.name_en)).toEqual([]);
  });

  it('[I8] сохраняет id и названия прежних упражнений и дополняет их данными библиотеки', () => {
    const previous = state.before?.exercises ?? [];
    const byId = new Map(state.rows.map((row) => [row.id, row]));

    expect(previous.map(({ id }) => ({ id, name: byId.get(id)?.name }))).toEqual(previous);
    expect(Object.fromEntries(previous.map(({ id, name }) => [name, byId.get(id)?.name_en]))).toEqual(
      PREVIOUS_NAMES_EN,
    );
    expect(previous.filter(({ id }) => byId.get(id)?.primary_muscles.length === 0)).toEqual([]);
  });

  it('[I9] не меняет записанную историю', async () => {
    const after = await readSnapshot(client());

    expect(state.before?.sets).toHaveLength(2);
    expect(after.sessions).toEqual(state.before?.sessions);
    expect(after.sets).toEqual(state.before?.sets);
  });

  it('[I10] выдаёт новой строке следующий id', async () => {
    const maxId = Math.max(...state.rows.map((row) => row.id));
    const inserted = await client().query<{ id: number }>(
      `INSERT INTO exercise (name) VALUES ('Новое упражнение') RETURNING id`,
    );

    expect(inserted.rows[0]?.id).toBeGreaterThan(maxId);
  });

  it('[I13] ссылается только на существующие файлы рисунков', () => {
    const images = state.rows.flatMap((row) => row.images);

    expect(images.length).toBeGreaterThan(0);
    expect(images.filter((image) => !existsSync(`${PUBLIC_DIR}${image}`))).toEqual([]);
  });

  it('[I14] указывает происхождение каждой записи', () => {
    const external = state.rows.flatMap((row) => row.sources).filter((item) => item.source !== 'agent');

    expect(state.rows.filter((row) => row.sources.length === 0).map((row) => row.name)).toEqual([]);
    expect(external.filter((item) => !item.id || !item.license)).toEqual([]);
  });

  it('[I15] называет Everkinetic у каждой записи с рисунком', () => {
    const uncredited = state.rows.filter(
      (row) => row.images.length > 0 && !row.sources.some((item) => item.source === 'everkinetic'),
    );

    expect(uncredited.map((row) => row.name)).toEqual([]);
  });

  it('[I16] не содержит записей под запрещающими лицензиями', () => {
    const sources = state.rows.flatMap((row) => row.sources);
    const licensesOf = (name: string) => [
      ...new Set(sources.filter((item) => item.source === name).map((item) => item.license ?? '')),
    ];

    expect(sources.filter((item) => /-(NC|ND)(-|$)/i.test(item.license ?? ''))).toEqual([]);
    expect(licensesOf('wger').filter((license) => !/^(CC-BY-SA|CC0)-/.test(license))).toEqual([]);
    expect(licensesOf('everkinetic')).toEqual(['CC-BY-SA-4.0']);
  });
});
