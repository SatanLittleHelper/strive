ALTER TABLE "exercise" DROP CONSTRAINT "exercise_equipment_known", DROP CONSTRAINT "exercise_muscles_known";

CREATE TYPE "equipment" AS ENUM (
  'bands', 'barbell', 'body_only', 'cable', 'dumbbell', 'ez_curl_bar', 'exercise_ball', 'foam_roll', 'kettlebells', 'machine', 'medicine_ball', 'other'
);

ALTER TABLE "exercise" ALTER COLUMN "equipment" TYPE "equipment" USING (
  CASE "equipment" WHEN 'e-z curl bar' THEN 'ez_curl_bar' ELSE replace("equipment", ' ', '_') END
)::"equipment";

ALTER TABLE "exercise" DROP COLUMN "primary_muscles", DROP COLUMN "secondary_muscles",
  ADD COLUMN "search_text" TEXT NOT NULL DEFAULT '';

ALTER TABLE "exercise" ALTER COLUMN "name" TYPE TEXT COLLATE "ru-RU-x-icu";

CREATE FUNCTION "exercise_search_text"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW."search_text" := replace(
    lower(concat_ws(' ', NEW."name", NEW."name_en", array_to_string(NEW."aliases", ' '))),
    'ё',
    'е'
  );
  RETURN NEW;
END $$;

CREATE TRIGGER "exercise_search_text" BEFORE INSERT OR UPDATE ON "exercise"
FOR EACH ROW EXECUTE FUNCTION "exercise_search_text"();

UPDATE "exercise" SET "search_text" = '';
