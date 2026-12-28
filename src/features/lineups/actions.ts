"use server";

import { z } from "zod";

import type { ActionResult } from "@/features/admin/action-result";
import { runMutation } from "@/features/admin/mutations";
import { authenticatedRequest } from "@/lib/auth/session";

import { matchPlayersSchema, type MatchPlayersInput } from "./schema";

/** Replaces the lineups of a match, what each player did in it and the MVP. */
export async function saveMatchPlayers(
  matchId: number,
  input: MatchPlayersInput,
): Promise<ActionResult> {
  const id = z.int().positive().parse(matchId);
  const parsed = matchPlayersSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Alineación no válida." };
  }
  return runMutation(() =>
    authenticatedRequest(`/admin/matches/${id}/players`, { method: "PUT", body: parsed.data }),
  );
}
