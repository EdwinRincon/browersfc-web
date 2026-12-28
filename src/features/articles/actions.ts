"use server";

import type { ActionResult, EntityId } from "@/features/admin/action-result";
import type { FormValues } from "@/features/admin/form-fields";
import { deleteEntity, saveEntity } from "@/features/admin/mutations";

import { articlesResource } from "./resource";
import { articleSchema } from "./schema";

export async function saveArticle(id: EntityId | null, values: FormValues): Promise<ActionResult> {
  return saveEntity(articlesResource, articleSchema, id, values);
}

export async function deleteArticle(id: EntityId): Promise<ActionResult> {
  return deleteEntity(articlesResource, id);
}
