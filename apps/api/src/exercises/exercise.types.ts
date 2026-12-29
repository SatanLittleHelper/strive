import type { ExerciseSource } from '@strive/api-interfaces';
import type { Prisma } from '../generated/prisma/client.js';

export function isExerciseSource(value: unknown): value is ExerciseSource {
  return (
    typeof value === 'object' &&
    value !== null &&
    'source' in value &&
    typeof value.source === 'string' &&
    'license' in value &&
    'author' in value
  );
}

export type ExerciseListRow = Prisma.exerciseGetPayload<{
  select: { id: true; name: true; equipment: true; muscles: { select: { muscle: { select: { code: true } } } } };
}>;

export type ExerciseDetailsRow = Prisma.exerciseGetPayload<{
  include: { muscles: { include: { muscle: true } } };
}>;
