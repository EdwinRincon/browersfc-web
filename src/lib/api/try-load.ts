import "server-only";

import { connection } from "next/server";

type LoadResult<T> = { ok: true; data: T } | { ok: false };

/**
 * Loads the public data of a page section at request time. A failure is logged and returned,
 * so one section can fail without taking down the whole page.
 */
export async function tryLoad<T>(load: () => Promise<T>): Promise<LoadResult<T>> {
  // Keeps the API out of the build, where it may not be running
  await connection();

  try {
    return { ok: true, data: await load() };
  } catch (error) {
    console.error("Could not load public data", error);
    return { ok: false };
  }
}
