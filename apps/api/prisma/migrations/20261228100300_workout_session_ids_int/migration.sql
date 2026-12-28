ALTER TABLE "workout_session"
  ALTER COLUMN "id" SET DATA TYPE INTEGER,
  ALTER COLUMN "workout_id" SET DATA TYPE INTEGER;
ALTER SEQUENCE "workout_session_id_seq" AS integer;
