CREATE TABLE "muscle_group" ("id" SERIAL NOT NULL, "key" TEXT NOT NULL, "name" TEXT NOT NULL, CONSTRAINT "muscle_group_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "muscle_group_key_key" ON "muscle_group"("key");
INSERT INTO "muscle_group" ("key", "name") VALUES
  ('quadriceps', 'Квадрицепсы'), ('hamstrings', 'Задняя поверхность бедра'), ('glutes', 'Ягодицы'),
  ('calves', 'Икры'), ('chest', 'Грудь'), ('back', 'Спина'), ('shoulders', 'Плечи'), ('biceps', 'Бицепс'),
  ('triceps', 'Трицепс'), ('abs', 'Пресс'), ('cardio', 'Кардио'), ('other', 'Другое');
