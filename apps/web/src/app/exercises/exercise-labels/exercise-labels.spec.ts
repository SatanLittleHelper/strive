import { describe, expect, it } from 'vitest';
import { equipmentLabel, muscleLabel } from './exercise-labels';

describe('подписи', () => {
  it('переводит мышцы и оборудование', () => {
    expect(muscleLabel('lats')).toBe('широчайшие');
    expect(equipmentLabel('body_only')).toBe('свой вес');
  });
});
