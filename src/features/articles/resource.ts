import "server-only";

import type { z } from "zod";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import type { Article } from "@/types/api";

import type { articleSchema } from "./schema";

export const articlesResource = createAdminResource<Article, z.output<typeof articleSchema>>(
  "articles",
);

export const articlesSorting: Sorting = {
  keys: ["title", "season", "date", "updated_at"],
  sort: "date",
  order: "desc",
};
