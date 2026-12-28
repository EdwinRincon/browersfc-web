"use server";

import type { ActionResult, EntityId } from "@/features/admin/action-result";
import type { FormValues } from "@/features/admin/form-fields";
import { deleteEntity, saveEntity } from "@/features/admin/mutations";

import { squadsResource } from "./resource";
import { squadMemberSchema, squadMemberUpdateSchema } from "./schema";

export async function saveSquadMember(
  id: EntityId | null,
  values: FormValues,
): Promise<ActionResult> {
  return saveEntity(squadsResource, squadMemberSchema, id, values, squadMemberUpdateSchema);
}

export async function deleteSquadMember(id: EntityId): Promise<ActionResult> {
  return deleteEntity(squadsResource, id);
}
