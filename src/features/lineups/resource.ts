import "server-only";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import { authenticatedRequest } from "@/lib/auth/session";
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

export async function getMatchLineup(matchId: number): Promise<Lineup[]> {
  return (await authenticatedRequest<Lineup[] | null>(`/matches/${matchId}/lineups`)) ?? [];
}
