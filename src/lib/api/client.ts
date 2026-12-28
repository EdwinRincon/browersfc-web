import "server-only";

import { unstable_rethrow } from "next/navigation";

import { API_BASE_URL } from "@/config/api";
import type { Paginated } from "@/types/api";

import { API_UNREACHABLE, ApiError, type ApiErrorBody } from "./error";
import { visitorHeaders } from "./visitor";

const REQUEST_TIMEOUT_MS = 10_000;

type QueryParams = Record<string, string | number | undefined>;

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  query?: QueryParams;
  body?: unknown;
  token?: string;
}

function buildUrl(path: string, query: QueryParams = {}): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) search.set(key, String(value));
  }
  return search.size > 0 ? `${API_BASE_URL}${path}?${search}` : `${API_BASE_URL}${path}`;
}

async function send(path: string, options: ApiRequestOptions): Promise<Response> {
  const headers = new Headers({ Accept: "application/json", ...visitorHeaders() });
  if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
  if (options.body !== undefined) headers.set("Content-Type", "application/json");

  try {
    return await fetch(buildUrl(path, options.query), {
      method: options.method ?? "GET",
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (cause) {
    // Next.js cancels the requests of prerenders that finished and of visitors who left
    unstable_rethrow(cause);
    if (cause instanceof Error && cause.name === "AbortError") throw cause;
    throw new ApiError(API_UNREACHABLE, { message: "The API is unreachable" }, { cause });
  }
}

async function sendOrThrow(path: string, options: ApiRequestOptions): Promise<Response> {
  const response = await send(path, options);
  if (response.ok) return response;

  const body = (await response.json().catch(() => ({}))) as ApiErrorBody;
  throw new ApiError(response.status, body);
}

/** Calls the API and returns the `data` property of its response envelope. */
export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const response = await sendOrThrow(path, options);
  if (response.status === 204) return undefined as T;

  const envelope = (await response.json()) as { data: T };
  return envelope.data;
}

/** Completes a login in the API, which answers with the token of the session in a cookie. */
export async function requestSession(
  path: string,
  body: unknown,
): Promise<{ token: string; maxAge: number }> {
  const response = await sendOrThrow(path, { method: "POST", body });

  for (const cookie of response.headers.getSetCookie()) {
    const token = /^token=([^;]+)/.exec(cookie)?.[1];
    const maxAge = /;\s*max-age=(\d+)/i.exec(cookie)?.[1];
    if (token && maxAge) return { token, maxAge: Number(maxAge) };
  }
  throw new Error("The API completed the login without a session cookie");
}

/** The API serializes empty lists as `null`. */
export function normalizePage<T>(page: { items: T[] | null; total_count: number }): Paginated<T> {
  return { items: page.items ?? [], total_count: page.total_count };
}
