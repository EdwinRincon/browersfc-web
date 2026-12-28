import "server-only";

import type { z } from "zod";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import type { PlayerTeam } from "@/types/api";

import type { playerTeamSchema } from "./schema";

export const playerTeamsResource = createAdminResource<
  PlayerTeam,
  z.output<typeof playerTeamSchema>
>("player-teams");

export const playerTeamsSorting: Sorting = {
  keys: ["player_name", "team_name", "start_date", "end_date"],
  sort: "start_date",
  order: "desc",
};
