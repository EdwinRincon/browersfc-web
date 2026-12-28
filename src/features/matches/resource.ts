import "server-only";

import type { z } from "zod";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import type { Match } from "@/types/api";

import type { matchSchema } from "./schema";

export const matchesResource = createAdminResource<Match, z.output<typeof matchSchema>>("matches");

export const matchesSorting: Sorting = {
  keys: ["kickoff", "home_team", "away_team", "status", "location", "season"],
  sort: "kickoff",
  order: "desc",
};
