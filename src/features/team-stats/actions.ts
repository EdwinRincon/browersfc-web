"use server";

import type { ActionResult, EntityId } from "@/features/admin/action-result";
import type { FormValues } from "@/features/admin/form-fields";
import { deleteEntity, saveEntity } from "@/features/admin/mutations";

import { teamStatsResource } from "./resource";
import { teamStatsSchema } from "./schema";

export async function saveTeamStats(
  id: EntityId | null,
  values: FormValues,
): Promise<ActionResult> {
  return saveEntity(teamStatsResource, teamStatsSchema, id, values);
}

export async function deleteTeamStats(id: EntityId): Promise<ActionResult> {
  return deleteEntity(teamStatsResource, id);
}
