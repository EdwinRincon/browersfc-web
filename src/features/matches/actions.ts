"use server";

import type { ActionResult, EntityId } from "@/features/admin/action-result";
import type { FormValues } from "@/features/admin/form-fields";
import { deleteEntity, saveEntity } from "@/features/admin/mutations";

import { matchesResource } from "./resource";
import { matchSchema } from "./schema";

export async function saveMatch(id: EntityId | null, values: FormValues): Promise<ActionResult> {
  return saveEntity(matchesResource, matchSchema, id, values);
}

export async function deleteMatch(id: EntityId): Promise<ActionResult> {
  return deleteEntity(matchesResource, id);
}
