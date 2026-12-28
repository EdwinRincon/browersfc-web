import "server-only";

import type { z } from "zod";

import type { Sorting } from "@/features/admin/list-params";
import { createAdminResource } from "@/features/admin/resource";
import type { RoleShort, User } from "@/types/api";

import type { userSchema } from "./schema";

export const usersResource = createAdminResource<User, z.output<typeof userSchema>>("users");

export const usersSorting: Sorting = {
  keys: ["username", "name", "last_name", "role_name", "created_at"],
  sort: "created_at",
  order: "desc",
};

export const rolesResource = createAdminResource<RoleShort, never>("roles", {
  listPath: "/admin/roles",
});
