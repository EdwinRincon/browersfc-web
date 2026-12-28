import "server-only";

import { getPublic } from "@/lib/api/public";
import { authenticatedRequest } from "@/lib/auth/session";
import type { Season, Standing } from "@/types/api";

export async function getStandings(season: number): Promise<Standing[]> {
  return authenticatedRequest<Standing[]>(`/seasons/${season}/standings`);
}

/** Table of the current season for the visitors. Empty until it has results. */
export async function getPublicStandings(): Promise<Standing[]> {
  const season = await getPublic<Season>("/seasons/current");
  if (!season) return [];
  const standings = (await getPublic<Standing[]>(`/seasons/${season.id}/standings`)) ?? [];
  return standings.some(({ played }) => played > 0) ? standings : [];
}
