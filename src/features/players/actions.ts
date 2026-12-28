"use server";

import type { ActionResult, EntityId } from "@/features/admin/action-result";
import type { FormValues } from "@/features/admin/form-fields";
import { deleteEntity, saveEntity } from "@/features/admin/mutations";

import { playersResource } from "./resource";
import { playerSchema } from "./schema";

export async function savePlayer(id: EntityId | null, values: FormValues): Promise<ActionResult> {
  return saveEntity(playersResource, playerSchema, id, values);
}

export async function deletePlayer(id: EntityId): Promise<ActionResult> {
  return deleteEntity(playersResource, id);
}
