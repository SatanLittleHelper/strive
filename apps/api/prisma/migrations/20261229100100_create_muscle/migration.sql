CREATE TYPE "muscle_code" AS ENUM ('quadriceps','hamstrings','glutes','calves','chest','lats','middle_back','lower_back','traps','shoulders','biceps','triceps','abdominals','cardio','forearms','adductors','abductors','neck');
CREATE TABLE "muscle" ("id" SERIAL NOT NULL, "group_id" INTEGER NOT NULL, "code" "muscle_code" NOT NULL, CONSTRAINT "muscle_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "muscle_code_key" ON "muscle"("code");
CREATE INDEX "muscle_group_id_idx" ON "muscle"("group_id");
ALTER TABLE "muscle" ADD CONSTRAINT "muscle_group_id_fkey" FOREIGN KEY ("group_id") REFERENCES "muscle_group"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
INSERT INTO "muscle" ("group_id", "code")
SELECT g."id", m."code"::"muscle_code"
FROM (VALUES
  ('quadriceps', 'quadriceps'), ('hamstrings', 'hamstrings'), ('glutes', 'glutes'), ('calves', 'calves'),
  ('chest', 'chest'), ('back', 'lats'), ('back', 'middle_back'), ('back', 'lower_back'), ('back', 'traps'),
  ('shoulders', 'shoulders'), ('biceps', 'biceps'), ('triceps', 'triceps'), ('abs', 'abdominals'),
  ('cardio', 'cardio'), ('other', 'forearms'), ('other', 'adductors'), ('other', 'abductors'), ('other', 'neck')
) AS m("key", "code")
JOIN "muscle_group" g ON g."key" = m."key";
