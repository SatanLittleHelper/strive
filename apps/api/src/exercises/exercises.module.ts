import { Module } from '@nestjs/common';
import { ExerciseRepository } from './exercise.repository/index.js';
import { ExercisesController } from './exercises.controller.js';

@Module({
  controllers: [ExercisesController],
  providers: [ExerciseRepository],
})
export class ExercisesModule {}
