export interface ApiErrorBody {
  message?: string;
  detail?: string;
  field?: string;
  /** Stable identifier of the errors that need a specific treatment. */
  reason?: string;
  validation?: Record<string, string>;
}

/** Status used when the API could not be reached or did not answer in time. */
export const API_UNREACHABLE = 503;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiErrorBody = {},
    options?: ErrorOptions,
  ) {
    super(body.message ?? `API request failed with status ${status}`, options);
    this.name = "ApiError";
  }
}

export function isApiError(error: unknown, status?: number): error is ApiError {
  return error instanceof ApiError && (status === undefined || error.status === status);
}
