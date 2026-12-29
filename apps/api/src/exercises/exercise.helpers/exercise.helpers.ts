import type { ExerciseDetails, ExerciseSource } from '@strive/api-interfaces';
import { isExerciseSource } from '../exercise.types.js';

const AGENT_SOURCE = 'agent';

export function splitWords(query = ''): string[] {
  return query
    .toLowerCase()
    .replaceAll('ё', 'е')
    .replace(/[\\%_]/g, '\\$&')
    .split(/\s+/)
    .filter(Boolean);
}

export function pickInstructions(
  ru: string[],
  en: string[],
): Pick<ExerciseDetails, 'instructions' | 'instructionsLanguage'> {
  if (ru.length > 0) return { instructions: ru, instructionsLanguage: 'ru' };
  if (en.length > 0) return { instructions: en, instructionsLanguage: 'en' };

  return { instructions: [], instructionsLanguage: null };
}

export function toExerciseSources(value: unknown): ExerciseSource[] {
  const records = Array.isArray(value) ? value.filter(isExerciseSource) : [];
  const unique = new Map(
    records
      .filter((record) => record.source !== AGENT_SOURCE)
      .map(({ source, license, author }) => [`${source}|${license}|${author}`, { source, license, author }]),
  );

  return [...unique.values()];
}
