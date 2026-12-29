"use server";

import { z } from "zod";

import type { ActionResult } from "@/features/admin/action-result";
import { runRequest } from "@/features/admin/mutations";
import type { ApiRequestOptions } from "@/lib/api/client";
import { authenticatedRequest } from "@/lib/auth/session";
import type { ChatMode } from "@/types/api";

const idSchema = z.int().positive();
const modeSchema = z.enum(["open", "slow", "closed"]);

async function moderate(
  matchId: number,
  path: string,
  options: ApiRequestOptions,
): Promise<ActionResult> {
  const id = idSchema.parse(matchId);
  const result = await runRequest(
    () => authenticatedRequest<void>(`/admin/matches/${id}/chat${path}`, options),
    "No se ha podido cambiar el chat.",
  );
  return result.ok ? { ok: true } : result;
}

export async function deleteMessage(matchId: number, messageId: number): Promise<ActionResult> {
  return moderate(matchId, `/messages/${idSchema.parse(messageId)}`, { method: "DELETE" });
}

/** Deletes the messages of an author, who cannot write again in the match. */
export async function muteAuthor(matchId: number, messageId: number): Promise<ActionResult> {
  return moderate(matchId, `/messages/${idSchema.parse(messageId)}/mute`, { method: "POST" });
}

export async function unmuteAll(matchId: number): Promise<ActionResult> {
  return moderate(matchId, "/mutes", { method: "DELETE" });
}

export async function setChatMode(matchId: number, mode: ChatMode): Promise<ActionResult> {
  return moderate(matchId, "/mode", { method: "PUT", body: { mode: modeSchema.parse(mode) } });
}
