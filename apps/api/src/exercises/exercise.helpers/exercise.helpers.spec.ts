import { describe, expect, it } from 'vitest';
import { pickInstructions, splitWords, toExerciseSources } from './exercise.helpers.js';

describe('splitWords', () => {
  it('режет запрос на слова, приводит регистр и «ё»', () => {
    expect(splitWords('  Жим ЛЁЖА ')).toEqual(['жим', 'лежа']);
    expect(splitWords()).toEqual([]);
  });

  it('экранирует знаки шаблона LIKE', () => {
    expect(splitWords('50% a_b')).toEqual(['50\\%', 'a\\_b']);
  });
});

describe('pickInstructions', () => {
  it('русский, иначе английский, иначе пусто', () => {
    expect(pickInstructions(['Сядьте'], ['Sit'])).toEqual({ instructions: ['Сядьте'], instructionsLanguage: 'ru' });
    expect(pickInstructions([], ['Sit'])).toEqual({ instructions: ['Sit'], instructionsLanguage: 'en' });
    expect(pickInstructions([], [])).toEqual({ instructions: [], instructionsLanguage: null });
  });
});

describe('toExerciseSources', () => {
  it('убирает agent и повторы, не отдаёт id источника', () => {
    const wger = { source: 'wger', id: '1', license: 'CC-BY-SA-4.0', author: 'ann' };
    const agent = { source: 'agent', id: null, license: null, author: null };

    expect(toExerciseSources([wger, { ...wger, id: '2' }, agent])).toEqual([
      { source: 'wger', license: 'CC-BY-SA-4.0', author: 'ann' },
    ]);
  });

  it('на значении не из списка источников возвращает пустой список', () => {
    expect(toExerciseSources(null)).toEqual([]);
    expect(toExerciseSources([{ license: 'MIT' }])).toEqual([]);
  });
});
