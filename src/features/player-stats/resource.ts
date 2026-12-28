import "server-only";

import type { ListParams, Sorting } from "@/features/admin/list-params";
import { fetchPage } from "@/features/admin/resource";
import type { Paginated, PlayerSeasonStats } from "@/types/api";

export const playerStatsSorting: Sorting = {
  keys: [
    "player",
    "matches",
    "goals",
    "assists",
    "saves",
    "yellow_cards",
    "red_cards",
    "mvp_count",
    "rating",
  ],
  sort: "goals",
  order: "desc",
};

/** Reads the totals of the squad in a season. */
export async function getPlayerStats(
  season: number,
  params: ListParams,
): Promise<Paginated<PlayerSeasonStats & { id: number }>> {
  const page = await fetchPage<PlayerSeasonStats>(`/seasons/${season}/player-stats`, params);
  return {
    ...page,
    items: page.items.map((stats) => ({ ...stats, id: stats.player.id })),
  };
}
