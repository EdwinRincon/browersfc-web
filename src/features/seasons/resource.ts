import "server-only";

import type { z } from "zod";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import type { Season } from "@/types/api";

import type { seasonSchema } from "./schema";

export const seasonsResource = createAdminResource<Season, z.output<typeof seasonSchema>>(
  "seasons",
);

export const seasonsSorting: Sorting = {
  keys: ["year", "start_date", "end_date", "is_current"],
  sort: "year",
  order: "desc",
};
