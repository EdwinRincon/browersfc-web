"use server";

import type { ActionResult, EntityId } from "@/features/admin/action-result";
import type { FormValues } from "@/features/admin/form-fields";
import { deleteEntity, saveEntity } from "@/features/admin/mutations";

import { teamsResource } from "./resource";
import { teamSchema } from "./schema";

export async function saveTeam(id: EntityId | null, values: FormValues): Promise<ActionResult> {
  return saveEntity(teamsResource, teamSchema, id, values);
}

export async function deleteTeam(id: EntityId): Promise<ActionResult> {
  return deleteEntity(teamsResource, id);
}
