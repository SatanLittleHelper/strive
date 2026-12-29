import type { ExerciseDetails, ExerciseSource } from '@strive/api-interfaces';
import { equipmentLabel, muscleLabel } from '../exercise-labels';
import type { ExerciseTag, ExerciseView } from './exercise-card.types';

const SOURCE_NAMES: Record<string, string> = {
  everkinetic: 'Everkinetic',
  'exercises-dataset': 'exercises-dataset',
  fedb: 'Free Exercise DB',
  longhaul: 'Longhaul Fitness',
  movekit: 'MoveKit',
  wger: 'wger',
};

function formatSource({ source, license, author }: ExerciseSource): string {
  const name = SOURCE_NAMES[source] ?? source;

  return [name, license, author === name ? null : author].filter(Boolean).join(', ');
}

function toTags({ primaryMuscles, secondaryMuscles, equipment }: ExerciseDetails): ExerciseTag[] {
  const neutral = [...secondaryMuscles.map(muscleLabel), ...(equipment === null ? [] : [equipmentLabel(equipment)])];

  return [
    ...primaryMuscles.map((muscle): ExerciseTag => ({ label: muscleLabel(muscle), appearance: 'primary' })),
    ...neutral.map((label): ExerciseTag => ({ label, appearance: 'neutral' })),
  ];
}

export function toExerciseView(details: ExerciseDetails): ExerciseView {
  return {
    name: details.name,
    images: details.images,
    language: details.instructionsLanguage,
    tags: toTags(details),
    steps: details.instructions.map((text, index) => ({ number: index + 1, text })),
    credits: details.sources.map(formatSource).join('; '),
  };
}
