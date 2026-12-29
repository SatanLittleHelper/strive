import type { ExerciseIdRequest } from '@strive/api-interfaces';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';
import { MAX_DB_ID } from '../workouts/index.js';

const MIN_EXERCISE_ID = 1;

export class ExerciseIdDto implements ExerciseIdRequest {
  @Type(() => Number)
  @IsInt()
  @Min(MIN_EXERCISE_ID)
  @Max(MAX_DB_ID)
  id!: number;
}
