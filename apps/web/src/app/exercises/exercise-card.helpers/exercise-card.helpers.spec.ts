import type { ExerciseDetails } from '@strive/api-interfaces';
import { describe, expect, it } from 'vitest';
import { toExerciseView } from './exercise-card.helpers';

const details: ExerciseDetails = {
  id: 1,
  name: 'Жим ногами',
  primaryMuscles: ['quadriceps'],
  secondaryMuscles: ['glutes'],
  equipment: 'machine',
  instructions: ['Sit', 'Sit'],
  instructionsLanguage: 'en',
  images: ['exercises/a.svg'],
  sources: [
    { source: 'everkinetic', license: 'CC-BY-SA-4.0', author: 'Everkinetic' },
    { source: 'wger', license: 'CC0-1.0', author: 'ann' },
  ],
};

describe('toExerciseView', () => {
  it('переводит подписи, нумерует шаги и собирает источники', () => {
    const view = toExerciseView(details);

    expect(view.tags).toEqual([
      { label: 'квадрицепсы', appearance: 'primary' },
      { label: 'ягодицы', appearance: 'neutral' },
      { label: 'тренажёр', appearance: 'neutral' },
    ]);
    expect(view.steps).toEqual([
      { number: 1, text: 'Sit' },
      { number: 2, text: 'Sit' },
    ]);
    expect(view.credits).toBe('Everkinetic, CC-BY-SA-4.0; wger, CC0-1.0, ann');
  });

  it('без оборудования не добавляет метку', () => {
    expect(toExerciseView({ ...details, equipment: null }).tags).toHaveLength(2);
  });
});
