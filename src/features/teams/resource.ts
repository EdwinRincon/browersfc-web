import "server-only";

import type { z } from "zod";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import type { Team } from "@/types/api";

import type { teamSchema } from "./schema";

export const teamsResource = createAdminResource<Team, z.output<typeof teamSchema>>("teams");

export const teamsSorting: Sorting = {
  keys: ["full_name", "short_name"],
  sort: "full_name",
  order: "asc",
};
