ALTER TABLE "workout_exercise"
  ALTER COLUMN "id" SET DATA TYPE INTEGER,
  ALTER COLUMN "workout_id" SET DATA TYPE INTEGER,
  ALTER COLUMN "exercise_id" SET DATA TYPE INTEGER;
ALTER SEQUENCE "workout_exercise_id_seq" AS integer;
