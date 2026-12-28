"use server";

import type { ActionResult, EntityId } from "@/features/admin/action-result";
import { deleteEntity, runMutation } from "@/features/admin/mutations";

import { planLineupChanges } from "./board";
import { getMatchLineup, lineupsResource } from "./resource";
import { matchLineupSchema, type MatchLineupInput } from "./schema";

/** Replaces the lineup of a match. */
export async function saveMatchLineup(input: MatchLineupInput): Promise<ActionResult> {
  const parsed = matchLineupSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Alineación no válida." };
  }
  const { matchId, entries } = parsed.data;

  return runMutation(async () => {
    const changes = planLineupChanges(await getMatchLineup(matchId), entries);
    await Promise.all([
      ...changes.remove.map((id) => lineupsResource.remove(id)),
      ...changes.update.map(({ id, entry }) => lineupsResource.update(id, entry)),
      ...changes.create.map((entry) => lineupsResource.create({ ...entry, match_id: matchId })),
    ]);
  });
}

export async function deleteLineup(id: EntityId): Promise<ActionResult> {
  return deleteEntity(lineupsResource, id);
}
