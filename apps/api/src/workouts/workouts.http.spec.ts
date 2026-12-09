import 'reflect-metadata';
import { HttpStatus, type INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import type { ApiResponse, Workout } from '@strive/api-interfaces';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { configureApp } from '../app/app.setup.js';
import {
  getDatabaseUrl,
  insertExercise,
  insertWorkout,
  insertWorkoutExercise,
  useDatabaseClient,
} from '../test-support/index.js';
import { WorkoutsController } from './workouts.controller.js';

const SUPERSET_GROUP = 1;
const SUPERSET_WORKOUT = { name: 'Суперсет HTTP' };
const UNKNOWN_WORKOUT_ID = 999;
const INVALID_IDS = ['abc', '0', '-1', '1.5', '99999999999999999999'];
const WORKOUT = { name: 'Тренировка HTTP', description: 'Проверка контракта' };
const EXERCISE_NAME = 'Жим';
const PLAN = { targetSets: 4, targetReps: 10 };
const TARGET_WEIGHT = 62.5;

describe('HTTP каталога тренировок', () => {
  const getClient = useDatabaseClient();
  const state: { app?: INestApplication; url?: string } = {};

  beforeAll(async () => {
    // dev-запуск идёт через tsx, который не эмитит метаданные типов параметров: проверяем в тех же условиях
    Reflect.deleteMetadata('design:paramtypes', WorkoutsController.prototype, 'getDetails');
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

  async function get(path: string): Promise<{ status: number; body: unknown }> {
    const response = await fetch(`${state.url}${path}`);

    return { status: response.status, body: await response.json() };
  }

  async function insertCatalogWorkout(): Promise<string> {
    const workoutId = await insertWorkout(getClient(), WORKOUT);
    const exerciseId = await insertExercise(getClient(), EXERCISE_NAME);
    await insertWorkoutExercise({ client: getClient(), workoutId, exerciseId, ...PLAN });

    return workoutId;
  }

  it('возвращает пустой список каталога', async () => {
    expect(await get('/api/workouts')).toMatchObject({
      status: HttpStatus.OK,
      body: { success: true, data: [] },
    });
  });

  it('возвращает сводки тренировок', async () => {
    const workoutId = await insertCatalogWorkout();

    expect(await get('/api/workouts')).toMatchObject({
      status: HttpStatus.OK,
      body: { success: true, data: [{ id: Number(workoutId), ...WORKOUT, exerciseCount: 1 }] },
    });
  });

  it('возвращает тренировку с планом упражнений', async () => {
    const workoutId = await insertCatalogWorkout();

    const response = await get(`/api/workouts/${workoutId}`);

    expect(response).toMatchObject({
      status: HttpStatus.OK,
      body: {
        success: true,
        data: {
          id: Number(workoutId),
          ...WORKOUT,
          exercises: [
            {
              exercise: { name: EXERCISE_NAME },
              occurrence: 1,
              sets: PLAN.targetSets,
              reps: PLAN.targetReps,
            },
          ],
        },
      },
    });
    const exercise = (response.body as ApiResponse<Workout>).data?.exercises[0];
    expect(exercise).not.toHaveProperty('repsMin');
    expect(exercise).not.toHaveProperty('repsMax');
  });

  it('отвечает 200 с data:null для несуществующей тренировки', async () => {
    expect(await get(`/api/workouts/${UNKNOWN_WORKOUT_ID}`)).toMatchObject({
      status: HttpStatus.OK,
      body: { success: true, data: null },
    }); // I1 (мягкий read-контракт; было NOT_FOUND/success:false)
  });

  it.each(INVALID_IDS)('отвечает 400 для некорректного id %s', async (id) => {
    expect(await get(`/api/workouts/${id}`)).toMatchObject({
      status: HttpStatus.BAD_REQUEST,
      body: { success: false, data: null },
    });
  });
  it('отдаёт целевой вес упражнения числом', async () => {
    const workoutId = await insertWorkout(getClient(), WORKOUT);
    const exerciseId = await insertExercise(getClient(), EXERCISE_NAME);
    await insertWorkoutExercise({
      client: getClient(),
      workoutId,
      exerciseId,
      ...PLAN,
      targetWeight: TARGET_WEIGHT,
    });

    expect(await get(`/api/workouts/${workoutId}`)).toMatchObject({
      status: HttpStatus.OK,
      body: { data: { exercises: [{ weight: TARGET_WEIGHT }] } },
    });
  });

  it('отдаёт weight: null для упражнения без целевого веса', async () => {
    const workoutId = await insertCatalogWorkout();

    expect(await get(`/api/workouts/${workoutId}`)).toMatchObject({
      status: HttpStatus.OK,
      body: { data: { exercises: [{ weight: null }] } },
    });
  });
  async function insertSupersetWorkout(): Promise<string> {
    const workoutId = await insertWorkout(getClient(), SUPERSET_WORKOUT);
    for (const group of [SUPERSET_GROUP, SUPERSET_GROUP, null]) {
      const exerciseId = await insertExercise(getClient());
      await insertWorkoutExercise({
        client: getClient(),
        workoutId,
        exerciseId,
        supersetGroup: group,
        ...PLAN,
      });
    }

    return workoutId;
  }

  it('[E1] отдаёт группу суперсета в деталях тренировки', async () => {
    const workoutId = await insertSupersetWorkout();

    const response = await get(`/api/workouts/${workoutId}`);

    expect(response.status).toBe(HttpStatus.OK);
    const workout = (response.body as ApiResponse<Workout>).data;
    expect(workout?.exercises.map((item) => item.supersetGroup)).toEqual([
      SUPERSET_GROUP,
      SUPERSET_GROUP,
      null,
    ]);
  });

  it('[E2] каталог с суперсетами отдаётся прежним форматом сводок', async () => {
    const workoutId = await insertSupersetWorkout();
    const plainId = await insertCatalogWorkout();

    expect(await get('/api/workouts')).toMatchObject({
      status: HttpStatus.OK,
      body: {
        success: true,
        data: [
          { id: Number(workoutId), exerciseCount: 3 },
          { id: Number(plainId), exerciseCount: 1 },
        ],
      },
    });
  });
  it('[E1] отдаёт id каждой строки плана при повторе упражнения', async () => {
    const workoutId = await insertWorkout(getClient(), WORKOUT);
    const exerciseId = await insertExercise(getClient(), 'Махи');
    for (const occurrence of [1, 2]) {
      await insertWorkoutExercise({
        client: getClient(),
        workoutId,
        exerciseId,
        occurrence,
        ...PLAN,
      });
    }

    const response = await get(`/api/workouts/${workoutId}`);

    const exercises = (response.body as ApiResponse<Workout>).data?.exercises ?? [];
    expect(exercises).toHaveLength(2);
    expect(new Set(exercises.map((item) => item.exercise.id)).size).toBe(1);
    expect(new Set(exercises.map((item) => item.id)).size).toBe(2);
  });
});
