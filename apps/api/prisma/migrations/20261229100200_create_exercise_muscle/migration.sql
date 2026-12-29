CREATE TABLE "exercise_muscle" ("exercise_id" INTEGER NOT NULL, "muscle_id" INTEGER NOT NULL, "is_primary" BOOLEAN NOT NULL, CONSTRAINT "exercise_muscle_pkey" PRIMARY KEY ("exercise_id", "muscle_id"));
CREATE INDEX "exercise_muscle_muscle_id_idx" ON "exercise_muscle"("muscle_id");
ALTER TABLE "exercise_muscle" ADD CONSTRAINT "exercise_muscle_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercise"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "exercise_muscle" ADD CONSTRAINT "exercise_muscle_muscle_id_fkey" FOREIGN KEY ("muscle_id") REFERENCES "muscle"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
INSERT INTO "exercise_muscle" ("exercise_id", "muscle_id", "is_primary")
SELECT DISTINCT e."id", m."id", true
FROM "exercise" e
CROSS JOIN unnest(e."primary_muscles") AS u("name")
JOIN "muscle" m ON m."code"::text = replace(u."name", ' ', '_');

INSERT INTO "exercise_muscle" ("exercise_id", "muscle_id", "is_primary")
SELECT e."id", m."id", true
FROM "exercise" e
JOIN "muscle" m ON m."code" = 'cardio'
WHERE cardinality(e."primary_muscles") = 0;

INSERT INTO "exercise_muscle" ("exercise_id", "muscle_id", "is_primary")
SELECT DISTINCT e."id", m."id", false
FROM "exercise" e
CROSS JOIN unnest(e."secondary_muscles") AS u("name")
JOIN "muscle" m ON m."code"::text = replace(u."name", ' ', '_')
ON CONFLICT DO NOTHING;
