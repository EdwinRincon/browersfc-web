export interface ActionFailure {
  ok: false;
  message: string;
  /** Status of the API response, when the API rejected the action. */
  status?: number;
  fieldErrors?: Record<string, string>;
  /** The user has to use their passkey again before retrying. */
  needsRecentLogin?: boolean;
}

export type ActionResult = { ok: true } | ActionFailure;

export type Loaded<T> = { ok: true; data: T } | ActionFailure;

export type EntityId = number | string;
