import "server-only";

import type { z } from "zod";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import type { PlayerTeam } from "@/types/api";

import type { squadPlaceSchema } from "./schema";

export const squadsResource = createAdminResource<PlayerTeam, z.output<typeof squadPlaceSchema>>(
  "player-teams",
);

export const squadsSorting: Sorting = {
  keys: ["squad_number", "player_name", "team_name"],
  sort: "team_name",
  order: "asc",
};
