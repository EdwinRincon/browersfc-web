import "server-only";

import type { z } from "zod";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import type { SquadMember } from "@/types/api";

import type { squadMemberSchema } from "./schema";

export const squadsResource = createAdminResource<SquadMember, z.output<typeof squadMemberSchema>>(
  "squad-members",
);

export const squadsSorting: Sorting = {
  keys: ["squad_number", "player_name"],
  sort: "squad_number",
  order: "asc",
};
