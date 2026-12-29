import 'reflect-metadata';
import { HttpStatus, type INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type {
  ApiResponse,
  Equipment,
  ExerciseDetails,
  ExerciseSearchResponse,
  Muscle,
  MuscleGroupSummary,
} from '@strive/api-interfaces';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { configureApp } from '../app/app.setup.js';
import { getDatabaseUrl, insertExercise, useDatabaseClient } from '../test-support/index.js';

interface ExerciseFixture {
  primary: Muscle[];
  secondary?: Muscle[];
  equipment?: Equipment;
  nameEn?: string;
  aliases?: string[];
}

describe('HTTP библиотеки упражнений', () => {
  const getClient = useDatabaseClient();
  const state: { app?: INestApplication; url?: string } = {};

  beforeAll(async () => {
    process.env['LOG_PRETTY'] = 'false';
    process.env['DATABASE_URL'] = getDatabaseUrl();
    const { AppModule } = await import('../app/app.module.js');
    const app = await NestFactory.create(AppModule, { logger: false });
    configureApp(app);
    await app.listen(0, '127.0.0.1');
    state.app = app;
    state.url = await app.getUrl();
  });

  afterAll(async () => {
    await state.app?.close();
  });

  async function get<T>(path: string): Promise<{ status: number; body: ApiResponse<T> }> {
    const response = await fetch(`${state.url}/api/exercises${path}`);

    return { status: response.status, body: (await response.json()) as ApiResponse<T> };
  }

  async function search(query: Record<string, string>): Promise<ExerciseSearchResponse> {
    const { body } = await get<ExerciseSearchResponse>(`?${new URLSearchParams(query).toString()}`);

    return body.data as ExerciseSearchResponse;
  }

  async function groupCounts(): Promise<Record<string, number>> {
    const { body } = await get<MuscleGroupSummary[]>('/groups');

    return Object.fromEntries((body.data ?? []).map(({ key, count }) => [key, count]));
  }

  async function add(name: string, fixture: ExerciseFixture): Promise<number> {
    const id = Number(await insertExercise(getClient(), name));
    await getClient().query(`UPDATE exercise SET name_en = $2, aliases = $3, equipment = $4::equipment WHERE id = $1`, [
      id,
      fixture.nameEn ?? null,
      fixture.aliases ?? [],
      fixture.equipment ?? null,
    ]);
    await link(id, fixture.primary, true);
    await link(id, fixture.secondary ?? [], false);

    return id;
  }

  async function link(id: number, muscles: Muscle[], isPrimary: boolean): Promise<void> {
    await getClient().query(
      `INSERT INTO exercise_muscle (exercise_id, muscle_id, is_primary)
       SELECT $1, id, $3 FROM muscle WHERE code::text = ANY($2::text[])`,
      [id, muscles, isPrimary],
    );
  }

  const names = (response: ExerciseSearchResponse) =>
    response.sections.map((section) => [section.key, section.exercises.map((item) => item.name)]);

  it('[I1] отдаёт все 12 групп по порядку со счётчиками', async () => {
    await add('Жим', { primary: ['chest'] });
    await add('Бег', { primary: ['cardio'] });

    const { body } = await get<MuscleGroupSummary[]>('/groups');

    expect(body.data?.map(({ label, count }) => [label, count])).toEqual([
      ['Квадрицепсы', 0],
      ['Задняя поверхность бедра', 0],
      ['Ягодицы', 0],
      ['Икры', 0],
      ['Грудь', 1],
      ['Спина', 0],
      ['Плечи', 0],
      ['Бицепс', 0],
      ['Трицепс', 0],
      ['Пресс', 0],
      ['Кардио', 1],
      ['Другое', 0],
    ]);
  });

  it('[I2] считает только основные мышцы', async () => {
    await add('Жим', { primary: ['chest'], secondary: ['triceps'] });

    expect(await groupCounts()).toMatchObject({ chest: 1, triceps: 0 });
  });

  it('[I3] показывает упражнение с мышцами двух групп в обеих', async () => {
    await add('Жим', { primary: ['chest', 'shoulders'] });

    expect(await groupCounts()).toMatchObject({ chest: 1, shoulders: 1 });
    expect(names(await search({ q: 'жим' }))).toEqual([
      ['chest', ['Жим']],
      ['shoulders', ['Жим']],
    ]);
  });

  it('[I4] сортирует группу по русскому алфавиту', async () => {
    for (const name of ['Жим', 'Ёрш', 'Аист']) {
      await add(name, { primary: ['chest'] });
    }

    expect(names(await search({ group: 'chest' }))).toEqual([['chest', ['Аист', 'Ёрш', 'Жим']]]);
  });

  it('[I5] применяет фильтр оборудования вместе с поиском', async () => {
    await add('Жим штанги', { primary: ['chest'], equipment: 'barbell' });
    await add('Жим гантелей', { primary: ['chest'], equipment: 'dumbbell' });
    await add('Тяга штанги', { primary: ['chest'], equipment: 'barbell' });

    const response = await search({ group: 'chest', q: 'жим', equipment: 'barbell' });

    expect(names(response)).toEqual([['chest', ['Жим штанги']]]);
  });

  it('[I6] не сужает список оборудования выбранным фильтром', async () => {
    await add('Первое', { primary: ['chest'], equipment: 'barbell' });
    await add('Второе', { primary: ['chest'], equipment: 'barbell' });
    await add('Третье', { primary: ['chest'], equipment: 'dumbbell' });
    await add('Четвёртое', { primary: ['chest'] });

    const response = await search({ group: 'chest', equipment: 'barbell' });

    expect(response.equipment).toEqual(['barbell', 'dumbbell']);
  });

  it('[I7] раскладывает результаты по непустым группам без дублей', async () => {
    await add('Тяга к груди', { primary: ['chest'] });
    await add('Тяга блока', { primary: ['lats', 'middle_back'] });

    expect(names(await search({ q: 'тяга' }))).toEqual([
      ['chest', ['Тяга к груди']],
      ['back', ['Тяга блока']],
    ]);
  });

  it('[I8] находит слова из разных полей в любом порядке', async () => {
    await add('Жим ногами', { primary: ['quadriceps'], nameEn: 'Leg Press', aliases: ['Платформа'] });

    expect(names(await search({ q: 'платформа жим' }))).toEqual([['quadriceps', ['Жим ногами']]]);
    expect(names(await search({ q: 'press ногами' }))).toEqual([['quadriceps', ['Жим ногами']]]);
    expect(names(await search({ q: 'жим штанга' }))).toEqual([]);
  });

  it('[I9] находит переименованное упражнение только по новым словам', async () => {
    const id = await add('Старое', { primary: ['chest'] });
    await getClient().query(`UPDATE exercise SET name = 'Новое' WHERE id = $1`, [id]);

    expect(names(await search({ q: 'новое' }))).toEqual([['chest', ['Новое']]]);
    expect(names(await search({ q: 'старое' }))).toEqual([]);
  });

  it('[I10] отклоняет слишком короткий запрос', async () => {
    expect((await get('?q=%D0%B6')).status).toBe(HttpStatus.BAD_REQUEST);
  });

  it('[I11] отклоняет неизвестное оборудование', async () => {
    expect((await get('?equipment=rocket')).status).toBe(HttpStatus.BAD_REQUEST);
  });

  it('[I12] отдаёт все поля карточки без X-Device-Id', async () => {
    const id = await add('Жим', { primary: ['chest'], secondary: ['triceps'], equipment: 'barbell' });
    await getClient().query(
      `UPDATE exercise SET instructions_ru = '{Лягте}', images = '{exercises/a.svg}',
       sources = '[{"source":"wger","id":"1","license":"CC0-1.0","author":"ann"}]' WHERE id = $1`,
      [id],
    );

    const { status, body } = await get<ExerciseDetails>(`/${id}`);

    expect(status).toBe(HttpStatus.OK);
    expect(body.data).toEqual({
      id,
      name: 'Жим',
      primaryMuscles: ['chest'],
      secondaryMuscles: ['triceps'],
      equipment: 'barbell',
      instructions: ['Лягте'],
      instructionsLanguage: 'ru',
      images: ['exercises/a.svg'],
      sources: [{ source: 'wger', license: 'CC0-1.0', author: 'ann' }],
    });
  });

  it('[I13] отдаёт пустые данные для несуществующего упражнения', async () => {
    const { status, body } = await get('/999999');

    expect(status).toBe(HttpStatus.OK);
    expect(body.data).toBeNull();
  });

  it('[I14] отклоняет невалидный id', async () => {
    for (const id of ['abc', '0']) {
      expect((await get(`/${id}`)).status).toBe(HttpStatus.BAD_REQUEST);
    }
  });
});
