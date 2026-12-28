import type { SharedSessionResponse } from '@strive/api-interfaces';

export type SharedReply = { body: SharedSessionResponse } | { status: number } | { abort: true };
