import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { apiRequest, normalizePage, type ApiRequestOptions } from "./client";
import { isApiError } from "./error";

/**
 * Tag of every cached response of the public endpoints. They share one tag because their
 * responses embed each other: a match, for example, includes team and season names.
 */
export const PUBLIC_DATA_TAG = "public-data";

type Query = ApiRequestOptions["query"];

/** Reads a public endpoint through the shared cache. Returns `null` when it answers 404. */
export async function getPublic<T>(path: string, query?: Query): Promise<T | null> {
  "use cache";
  cacheLife("publicData");
  cacheTag(PUBLIC_DATA_TAG);

  try {
    return await apiRequest<T>(path, { query });
  } catch (error) {
    if (isApiError(error, 404)) return null;
    throw error;
  }
}

export async function getPublicList<T>(path: string, query?: Query): Promise<T[]> {
  const page = await getPublic<{ items: T[] | null; total_count: number }>(path, query);
  return page ? normalizePage(page).items : [];
}
