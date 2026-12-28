import type { SessionIdRequest } from '@strive/api-interfaces';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';
import { MAX_DB_ID } from '../workouts/index.js';
import { MIN_SESSION_ID } from './sessions.constants.js';

export class SessionIdDto implements SessionIdRequest {
  @Type(() => Number)
  @IsInt()
  @Min(MIN_SESSION_ID)
  @Max(MAX_DB_ID)
  id!: number;
}
