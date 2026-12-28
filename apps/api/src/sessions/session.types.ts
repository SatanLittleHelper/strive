import type { SessionExerciseResults, WorkoutSession } from '@strive/api-interfaces';
import type { Prisma } from '../generated/prisma/client.js';
import type { SESSION_INCLUDE } from './sessions.constants.js';

export type SessionRow = Prisma.workout_sessionGetPayload<{ include: typeof SESSION_INCLUDE }>;

export interface SaveSetParams {
  sessionId: number;
  workoutExerciseId: number;
  setNumber: number;
}

export type SetResultRow = Prisma.set_resultGetPayload<Record<string, never>>;

export interface FinishedWorkoutSession extends WorkoutSession {
  finishedAt: string;
}

export interface FinishedSessionExercises {
  id: number;
  workout: { id: number; name: string };
  startedAt: string;
  finishedAt: string;
  exercises: SessionExerciseResults[];
}

export function isFinishedSession(session: WorkoutSession): session is FinishedWorkoutSession {
  return session.finishedAt !== null;
}

export type ShareRow = Pick<SessionRow, 'share_token' | 'share_expires_at'>;
