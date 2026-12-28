"use server";

import type { ActionResult, EntityId } from "@/features/admin/action-result";
import type { FormValues } from "@/features/admin/form-fields";
import { deleteEntity, saveEntity } from "@/features/admin/mutations";

import { playerTeamsResource } from "./resource";
import { playerTeamSchema } from "./schema";

export async function savePlayerTeam(
  id: EntityId | null,
  values: FormValues,
): Promise<ActionResult> {
  return saveEntity(playerTeamsResource, playerTeamSchema, id, values);
}

export async function deletePlayerTeam(id: EntityId): Promise<ActionResult> {
  return deleteEntity(playerTeamsResource, id);
}
