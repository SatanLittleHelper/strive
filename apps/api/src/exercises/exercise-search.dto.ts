import { MIN_SEARCH_LENGTH, type Equipment, type ExerciseSearchRequest } from '@strive/api-interfaces';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { $Enums } from '../generated/prisma/client.js';

const MAX_SEARCH_LENGTH = 100;

export class ExerciseSearchDto implements ExerciseSearchRequest {
  @IsOptional()
  @IsString()
  @MinLength(MIN_SEARCH_LENGTH)
  @MaxLength(MAX_SEARCH_LENGTH)
  q?: string;

  @IsOptional()
  @IsString()
  group?: string;

  @IsOptional()
  @IsIn(Object.values($Enums.equipment))
  equipment?: Equipment;
}
