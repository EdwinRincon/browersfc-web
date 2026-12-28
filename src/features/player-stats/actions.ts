"use server";

import type { ActionResult, EntityId } from "@/features/admin/action-result";
import type { FormValues } from "@/features/admin/form-fields";
import { deleteEntity, saveEntity } from "@/features/admin/mutations";

import { playerStatsResource } from "./resource";
import { playerStatSchema, playerStatUpdateSchema } from "./schema";

export async function savePlayerStat(
  id: EntityId | null,
  values: FormValues,
): Promise<ActionResult> {
  return saveEntity(playerStatsResource, playerStatSchema, id, values, playerStatUpdateSchema);
}

export async function deletePlayerStat(id: EntityId): Promise<ActionResult> {
  return deleteEntity(playerStatsResource, id);
}
