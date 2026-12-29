import { Controller, Get, Param, Query } from '@nestjs/common';
import type { ExerciseDetails, ExerciseSearchResponse, MuscleGroupSummary } from '@strive/api-interfaces';
import { ExerciseIdDto } from './exercise-id.dto.js';
import { ExerciseRepository } from './exercise.repository/index.js';
import { ExerciseSearchDto } from './exercise-search.dto.js';

@Controller('exercises')
export class ExercisesController {
  constructor(private readonly exercises: ExerciseRepository) {}

  @Get()
  search(@Query() query: ExerciseSearchDto): Promise<ExerciseSearchResponse> {
    return this.exercises.search(query);
  }

  @Get('groups')
  getGroups(): Promise<MuscleGroupSummary[]> {
    return this.exercises.getGroups();
  }

  @Get(':id')
  getDetails(@Param() params: ExerciseIdDto): Promise<ExerciseDetails | null> {
    return this.exercises.findById(params.id);
  }
}
