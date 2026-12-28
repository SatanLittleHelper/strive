export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

export interface ShareLinkParams {
  token: string;
  origin?: string;
  nav?: Navigator;
}

export interface ShareMessage {
  type: 'success' | 'error';
  text: string;
}
