import "server-only";

import type { z } from "zod";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import type { TeamStats } from "@/types/api";

import type { teamStatsSchema } from "./schema";

export const teamStatsResource = createAdminResource<TeamStats, z.output<typeof teamStatsSchema>>(
  "team-stats",
);

export const teamStatsSorting: Sorting = {
  keys: [
    "team_name",
    "season",
    "wins",
    "draws",
    "losses",
    "goals_for",
    "goals_against",
    "points",
    "rank",
  ],
  sort: "rank",
  order: "asc",
};
