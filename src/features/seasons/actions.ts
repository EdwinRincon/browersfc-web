"use server";

import { z } from "zod";

import type { ActionResult, EntityId } from "@/features/admin/action-result";
import type { FormValues } from "@/features/admin/form-fields";
import { deleteEntity, runMutation, saveEntity } from "@/features/admin/mutations";

import { authenticatedRequest } from "@/lib/auth/session";

import { seasonsResource } from "./resource";
import { seasonSchema } from "./schema";

export async function saveSeason(id: EntityId | null, values: FormValues): Promise<ActionResult> {
  return saveEntity(seasonsResource, seasonSchema, id, values);
}

export async function deleteSeason(id: EntityId): Promise<ActionResult> {
  return deleteEntity(seasonsResource, id);
}

export async function setCurrentSeason(id: EntityId): Promise<ActionResult> {
  const seasonId = z.int().positive().parse(id);
  return runMutation(() =>
    authenticatedRequest(`/admin/seasons/${seasonId}/set-current`, { method: "PUT" }),
  );
}
