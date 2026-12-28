import "server-only";

import type { z } from "zod";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import type { PlayerStat } from "@/types/api";

import type { playerStatSchema } from "./schema";

export const playerStatsResource = createAdminResource<
  PlayerStat,
  z.output<typeof playerStatSchema>
>("player-stats");

export const playerStatsSorting: Sorting = {
  keys: ["player_name", "season", "goals", "assists", "saves", "created_at"],
  sort: "created_at",
  order: "desc",
};
