import { httpResource, type HttpResourceRef } from '@angular/common/http';
import { Service } from '@angular/core';
import type {
  ExerciseDetails,
  ExerciseSearchRequest,
  ExerciseSearchResponse,
  MuscleGroupSummary,
} from '@strive/api-interfaces';
import { API_URL_PREFIX } from '../api';
import { toSearchParams } from './exercise-query';

const EXERCISES_URL = `${API_URL_PREFIX}/exercises`;

@Service()
export class ExercisesService {
  getGroups(): HttpResourceRef<MuscleGroupSummary[] | undefined> {
    return httpResource<MuscleGroupSummary[]>(() => `${EXERCISES_URL}/groups`);
  }

  search(request: () => ExerciseSearchRequest | undefined): HttpResourceRef<ExerciseSearchResponse | undefined> {
    return httpResource<ExerciseSearchResponse>(() => {
      const value = request();

      return value && { url: EXERCISES_URL, params: toSearchParams(value) };
    });
  }

  getDetails(id: () => number): HttpResourceRef<ExerciseDetails | null | undefined> {
    return httpResource<ExerciseDetails | null>(() => `${EXERCISES_URL}/${id()}`);
  }
}
