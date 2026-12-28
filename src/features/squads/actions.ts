"use server";

import type { ActionResult, EntityId } from "@/features/admin/action-result";
import type { FormValues } from "@/features/admin/form-fields";
import { deleteEntity, saveEntity } from "@/features/admin/mutations";

import { squadsResource } from "./resource";
import { squadPlaceSchema, squadPlaceUpdateSchema } from "./schema";

export async function saveSquadPlace(
  id: EntityId | null,
  values: FormValues,
): Promise<ActionResult> {
  return saveEntity(squadsResource, squadPlaceSchema, id, values, squadPlaceUpdateSchema);
}

export async function deleteSquadPlace(id: EntityId): Promise<ActionResult> {
  return deleteEntity(squadsResource, id);
}
