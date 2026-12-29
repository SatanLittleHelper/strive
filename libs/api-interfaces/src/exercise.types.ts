export type Muscle =
  | 'quadriceps'
  | 'hamstrings'
  | 'glutes'
  | 'calves'
  | 'chest'
  | 'lats'
  | 'middle_back'
  | 'lower_back'
  | 'traps'
  | 'shoulders'
  | 'biceps'
  | 'triceps'
  | 'abdominals'
  | 'cardio'
  | 'forearms'
  | 'adductors'
  | 'abductors'
  | 'neck';

export type Equipment =
  | 'bands'
  | 'barbell'
  | 'body_only'
  | 'cable'
  | 'dumbbell'
  | 'ez_curl_bar'
  | 'exercise_ball'
  | 'foam_roll'
  | 'kettlebells'
  | 'machine'
  | 'medicine_ball'
  | 'other';

export interface MuscleGroupSummary {
  key: string;
  label: string;
  count: number;
}

export interface ExerciseListItem {
  id: number;
  name: string;
  primaryMuscles: Muscle[];
  equipment: Equipment | null;
}

export interface ExerciseSection {
  key: string;
  label: string;
  exercises: ExerciseListItem[];
}

export interface ExerciseSearchRequest {
  q?: string;
  group?: string;
  equipment?: Equipment;
}

export interface ExerciseSearchResponse {
  sections: ExerciseSection[];
  equipment: Equipment[];
}

export interface ExerciseSource {
  source: string;
  license: string | null;
  author: string | null;
}

export type InstructionsLanguage = 'ru' | 'en';

export interface ExerciseDetails {
  id: number;
  name: string;
  primaryMuscles: Muscle[];
  secondaryMuscles: Muscle[];
  equipment: Equipment | null;
  instructions: string[];
  instructionsLanguage: InstructionsLanguage | null;
  images: string[];
  sources: ExerciseSource[];
}

export interface ExerciseIdRequest {
  id: number;
}
