import type { InstructionsLanguage } from '@strive/api-interfaces';

export interface ExerciseTag {
  label: string;
  appearance: 'primary' | 'neutral';
}

export interface ExerciseStep {
  number: number;
  text: string;
}

export interface ExerciseView {
  name: string;
  images: string[];
  language: InstructionsLanguage | null;
  tags: ExerciseTag[];
  steps: ExerciseStep[];
  credits: string;
}
