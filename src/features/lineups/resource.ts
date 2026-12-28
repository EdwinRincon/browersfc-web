import "server-only";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import type { Lineup } from "@/types/api";

import type { LineupEntry } from "./board";

export const lineupsResource = createAdminResource<Lineup, LineupEntry & { match_id: number }>(
  "lineups",
);

export const lineupsSorting: Sorting = {
  keys: ["match_date", "player_name", "position", "starting"],
  sort: "match_date",
  order: "desc",
};

/**
 * Lineup of one match. It filters the full list because `GET /matches/:id/lineups` answers 400
 * to every request: its handler reads a path parameter with a different name.
 */
export async function getMatchLineup(matchId: number): Promise<Lineup[]> {
  const lineups = await lineupsResource.listAll({ sort: "match_date", order: "desc" });
  return lineups.filter((lineup) => lineup.match_id === matchId);
}
