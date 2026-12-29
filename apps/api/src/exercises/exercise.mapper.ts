import type { ExerciseDetails, ExerciseListItem, Muscle } from '@strive/api-interfaces';
import { pickInstructions, toExerciseSources } from './exercise.helpers/index.js';
import type { ExerciseDetailsRow, ExerciseListRow } from './exercise.types.js';

export function toExerciseListItem({ id, name, equipment, muscles }: ExerciseListRow): ExerciseListItem {
  return { id, name, equipment, primaryMuscles: muscles.map(({ muscle }) => muscle.code) };
}

export function toExerciseDetails(row: ExerciseDetailsRow): ExerciseDetails {
  const codes = (isPrimary: boolean): Muscle[] =>
    row.muscles.filter((item) => item.is_primary === isPrimary).map(({ muscle }) => muscle.code);

  return {
    id: row.id,
    name: row.name,
    primaryMuscles: codes(true),
    secondaryMuscles: codes(false),
    equipment: row.equipment,
    ...pickInstructions(row.instructions_ru, row.instructions_en),
    images: row.images,
    sources: toExerciseSources(row.sources),
  };
}
