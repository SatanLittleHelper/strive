import type { Prisma } from '../generated/prisma/client.js';

export const WORKOUT_SUMMARY_INCLUDE = {
  _count: { select: { workout_exercises: true } },
} satisfies Prisma.workoutInclude;

export const WORKOUT_INCLUDE = {
  workout_exercises: { orderBy: { id: 'asc' }, include: { exercise: { select: { id: true, name: true } } } },
} satisfies Prisma.workoutInclude;

export const MIN_WORKOUT_ID = 1;
export const MAX_DB_ID = 2_147_483_647;
