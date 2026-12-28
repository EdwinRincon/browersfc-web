import "server-only";

import type { z } from "zod";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import type { Player } from "@/types/api";

import type { playerSchema } from "./schema";

export const playersResource = createAdminResource<Player, z.output<typeof playerSchema>>(
  "players",
);

export const playersSorting: Sorting = {
  keys: [
    "squad_number",
    "nick_name",
    "position",
    "age",
    "height",
    "foot",
    "rating",
    "matches",
    "goals",
    "assists",
  ],
  sort: "squad_number",
  order: "asc",
};
