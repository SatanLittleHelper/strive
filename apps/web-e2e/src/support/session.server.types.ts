import type { SaveSetResultRequest, SessionHistoryResponse, WorkoutSession } from '@strive/api-interfaces';

export interface SavedRequest {
  workoutExerciseId: number;
  setNumber: number;
  body: SaveSetResultRequest;
}

export interface SessionServerOptions {
  session?: WorkoutSession;
  history?: SessionHistoryResponse | { status: number };
  saveStatus?: number;
  finishStatus?: number;
  holdSaves?: boolean;
  holdHistory?: boolean;
}

export interface SessionServer {
  saves: SavedRequest[];
  finishes: string[];
  releaseSaves: () => void;
  releaseHistory: () => void;
}
