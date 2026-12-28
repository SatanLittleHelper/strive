ALTER TABLE "exercise" ALTER COLUMN "id" SET DATA TYPE INTEGER;
ALTER SEQUENCE "exercise_id_seq" AS integer;

ALTER TABLE "exercise"
  ADD COLUMN "name_en" TEXT,
  ADD COLUMN "instructions_en" TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "instructions_ru" TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "primary_muscles" TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "secondary_muscles" TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "equipment" TEXT,
  ADD COLUMN "aliases" TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "sources" JSONB NOT NULL DEFAULT '[]';

ALTER TABLE "exercise"
  ADD CONSTRAINT "exercise_muscles_known" CHECK (
    ("primary_muscles" || "secondary_muscles") <@ ARRAY[
      'abdominals','abductors','adductors','biceps','calves','chest','forearms','glutes','hamstrings',
      'lats','lower back','middle back','neck','quadriceps','shoulders','traps','triceps'
    ]::text[]
  ),
  ADD CONSTRAINT "exercise_equipment_known" CHECK (
    "equipment" IS NULL OR "equipment" IN (
      'bands','barbell','body only','cable','dumbbell','e-z curl bar','exercise ball','foam roll',
      'kettlebells','machine','medicine ball','other'
    )
  );
