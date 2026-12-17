import type { ResourceSnapshot } from '@angular/core';

export function resourceValue<T>(resource: {
  snapshot: () => ResourceSnapshot<T>;
}): NonNullable<T> | null {
  const snapshot = resource.snapshot();

  return snapshot.status === 'error' ? null : (snapshot.value ?? null);
}
