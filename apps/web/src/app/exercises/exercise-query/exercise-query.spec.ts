import { describe, expect, it } from 'vitest';
import { toSearchParams, toSearchQuery } from './exercise-query';

describe('toSearchQuery', () => {
  it('ищет от двух символов без краевых пробелов', () => {
    expect(toSearchQuery(' жи ')).toBe('жи');
    expect(toSearchQuery(' ж ')).toBeUndefined();
    expect(toSearchQuery()).toBeUndefined();
  });
});

describe('toSearchParams', () => {
  it('не отправляет незаданные параметры', () => {
    expect(toSearchParams({ group: 'chest', q: '', equipment: undefined })).toEqual({ group: 'chest' });
  });
});
