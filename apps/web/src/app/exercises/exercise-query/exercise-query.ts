import { MIN_SEARCH_LENGTH, type ExerciseSearchRequest } from '@strive/api-interfaces';

export function toSearchQuery(value = ''): string | undefined {
  const query = value.trim();

  return query.length >= MIN_SEARCH_LENGTH ? query : undefined;
}

export function toSearchParams(request: ExerciseSearchRequest): Record<string, string> {
  return Object.fromEntries(Object.entries(request).filter((entry): entry is [string, string] => !!entry[1]));
}
