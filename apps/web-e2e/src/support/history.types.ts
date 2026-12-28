import type { SetResult } from '@strive/api-interfaces';

export interface FinishedSessionOptions {
  id: number;
  name: string;
  results?: SetResult[];
}
