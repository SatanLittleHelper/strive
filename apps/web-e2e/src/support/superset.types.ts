export interface SupersetWorkout {
  workoutName: string;
  exerciseNames: { block: string; lateral: string; french: string };
  cleanup: () => Promise<void>;
}
