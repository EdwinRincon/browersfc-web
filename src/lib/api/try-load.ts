import "server-only";

import { cacheLife } from "next/cache";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

type LoadResult<T> = { ok: true; data: T } | { ok: false };

/**
 * Loads the public data of a page section.
 *
 * Once the website is running, an error stops the renewal of the page, and visitors keep
 * getting its last version. A build has no last version and must not depend on the API, so it
 * goes on without the section, and the first visit renews the page.
 */
export async function tryLoad<T>(load: () => Promise<T>): Promise<LoadResult<T>> {
  try {
    return { ok: true, data: await load() };
  } catch (error) {
    if (process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD) throw error;
    console.warn("Built a page without its data: the API did not answer");
    await renewOnFirstVisit();
    return { ok: false };
  }
}

/** Shortens the life of the page that calls it. */
async function renewOnFirstVisit(): Promise<void> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 1, expire: 31_536_000 });
}
