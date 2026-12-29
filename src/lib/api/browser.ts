import { API_BASE_URL } from "@/config/api";

import { API_UNREACHABLE, ApiError, type ApiErrorBody } from "./error";

const REQUEST_TIMEOUT_MS = 10_000;

interface BrowserRequestOptions {
  method: "POST" | "PUT" | "DELETE";
  body?: unknown;
  /** Finishes the request even if the page closes. */
  keepalive?: boolean;
}

/**
 * Calls the public API from the browser. It is for what a visitor does many times during a
 * match, which would use up the functions of the host. It never sends the session.
 */
export async function browserRequest<T = void>(
  path: string,
  { method, body, keepalive }: BrowserRequestOptions,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      keepalive,
      credentials: "omit",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (cause) {
    throw new ApiError(API_UNREACHABLE, {}, { cause });
  }
  if (!response.ok) {
    throw new ApiError(response.status, (await response.json().catch(() => ({}))) as ApiErrorBody);
  }
  if (response.status === 204) return undefined as T;
  return ((await response.json()) as { data: T }).data;
}
