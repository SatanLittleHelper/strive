import type { StartSessionRequest } from '@strive/api-interfaces';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';
import { MAX_DB_ID } from '../workouts/index.js';
import { MIN_SESSION_ID } from './sessions.constants.js';

export class StartSessionDto implements StartSessionRequest {
  @Type(() => Number)
  @IsInt()
  @Min(MIN_SESSION_ID)
  @Max(MAX_DB_ID)
  workoutId!: number;
}
