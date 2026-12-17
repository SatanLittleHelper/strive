import { computed, signal } from '@angular/core';
import type { ResourceSnapshot } from '@angular/core';
import { describe, expect, it } from 'vitest';
import { resourceValue } from './resource-value.helpers';

interface Thing {
  id: number;
}

const THING: Thing = { id: 1 };
const BOOM = new Error('boom');

function fakeResource<T>(snapshot: () => ResourceSnapshot<T>) {
  return { snapshot };
}

describe('resourceValue', () => {
  it('[U1] отдаёт разрешённое значение как есть', () => {
    const resource = fakeResource<Thing | undefined>(() => ({ status: 'resolved', value: THING }));

    expect(resourceValue(resource)).toBe(THING);
  });

  it('[U2] разрешённую мягкую пустоту отдаёт null', () => {
    const resource = fakeResource<Thing | null | undefined>(() => ({
      status: 'resolved',
      value: null,
    }));

    expect(resourceValue(resource)).toBeNull();
  });

  it('[U3] в состоянии error отдаёт null и не бросает', () => {
    const resource = fakeResource<Thing | null | undefined>(() => ({
      status: 'error',
      error: BOOM,
    }));

    expect(() => resourceValue(resource)).not.toThrow();
    expect(resourceValue(resource)).toBeNull();
  });

  it('[U4] во время загрузки отдаёт null', () => {
    const resource = fakeResource<Thing | null | undefined>(() => ({
      status: 'loading',
      value: undefined,
    }));

    expect(resourceValue(resource)).toBeNull();
  });

  it('[U5] в состоянии idle отдаёт null', () => {
    const resource = fakeResource<Thing | null | undefined>(() => ({
      status: 'idle',
      value: undefined,
    }));

    expect(resourceValue(resource)).toBeNull();
  });

  it('[U6] на перечитывании сохраняет прежнее значение', () => {
    const resource = fakeResource<Thing | undefined>(() => ({ status: 'reloading', value: THING }));

    expect(resourceValue(resource)).toBe(THING);
  });

  it('[U7] отдаёт локально записанное значение', () => {
    const resource = fakeResource<Thing | undefined>(() => ({ status: 'local', value: THING }));

    expect(resourceValue(resource)).toBe(THING);
  });

  it('[U8] чтение внутри computed реагирует на смену состояний', () => {
    const state = signal<ResourceSnapshot<Thing | null | undefined>>({
      status: 'idle',
      value: undefined,
    });
    const resource = fakeResource<Thing | null | undefined>(() => state());
    const read = computed(() => resourceValue(resource));

    expect(read()).toBeNull();
    state.set({ status: 'resolved', value: THING });
    expect(read()).toBe(THING);
    state.set({ status: 'error', error: BOOM });
    expect(read()).toBeNull();
  });

  it('[U9] вне реактивного контекста отдаёт текущее значение', () => {
    const state = signal<ResourceSnapshot<Thing | null | undefined>>({
      status: 'idle',
      value: undefined,
    });
    const resource = fakeResource<Thing | null | undefined>(() => state());

    expect(resourceValue(resource)).toBeNull();
    state.set({ status: 'resolved', value: THING });
    expect(resourceValue(resource)).toBe(THING);
    state.set({ status: 'error', error: BOOM });
    expect(resourceValue(resource)).toBeNull();
  });
});
