import { Controller, Get, Param } from '@nestjs/common';
import type { Workout, WorkoutSummary } from '@strive/api-interfaces';
import { WorkoutIdDto } from './workout-id.dto.js';
import { WorkoutRepository } from './workout.repository/index.js';

@Controller('workouts')
export class WorkoutsController {
  constructor(private readonly workouts: WorkoutRepository) {}

  @Get()
  getList(): Promise<WorkoutSummary[]> {
    return this.workouts.findAll();
  }

  @Get(':id')
  getDetails(
    @Param()
    params: WorkoutIdDto,
  ): Promise<Workout | null> {
    return this.workouts.getById(params.id);
  }
}
