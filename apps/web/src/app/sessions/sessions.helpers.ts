import { SET_RESULT_LIMITS } from '@strive/api-interfaces';

export const RPE_VALUES: readonly number[] = Array.from(
  { length: SET_RESULT_LIMITS.rpeMax - SET_RESULT_LIMITS.rpeMin + 1 },
  (_, index) => SET_RESULT_LIMITS.rpeMin + index,
);
