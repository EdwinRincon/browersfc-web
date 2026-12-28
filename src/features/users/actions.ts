"use server";

import type { ActionResult, EntityId } from "@/features/admin/action-result";
import type { FormValues } from "@/features/admin/form-fields";
import { deleteEntity, saveEntity } from "@/features/admin/mutations";

import { usersResource } from "./resource";
import { userSchema } from "./schema";

export async function saveUser(id: EntityId | null, values: FormValues): Promise<ActionResult> {
  return saveEntity(usersResource, userSchema, id, values);
}

export async function deleteUser(id: EntityId): Promise<ActionResult> {
  return deleteEntity(usersResource, id);
}
