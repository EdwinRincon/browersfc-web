import "server-only";

import type { z } from "zod";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import type { Player } from "@/types/api";

import type { playerSchema } from "./schema";

export const playersResource = createAdminResource<Player, z.output<typeof playerSchema>>(
  "players",
  // The list holds personal data, so only administrators can read it
  { listPath: "/admin/players" },
);

export const playersSorting: Sorting = {
  keys: ["nick_name", "position", "birth_date", "height", "foot"],
  sort: "nick_name",
  order: "asc",
};
