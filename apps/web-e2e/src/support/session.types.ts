import type { SetResult } from '@strive/api-interfaces';

export interface SessionOptions {
  exerciseCount?: number;
  exerciseIds?: number[];
  sets?: number;
  supersetGroups?: Array<number | null>;
  weight?: number | null;
  reps?: number;
  results?: SetResult[];
}
