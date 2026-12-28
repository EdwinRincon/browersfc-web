"use server";

import { z } from "zod";

import type { ActionResult } from "@/features/admin/action-result";
import { runMutation } from "@/features/admin/mutations";
import { authenticatedRequest } from "@/lib/auth/session";

const idSchema = z.int().positive();
const goalSchema = z.object({
  team_id: idSchema,
  player_id: idSchema.optional(),
  last_goal_id: idSchema.optional(),
});

export async function startMatch(matchId: number): Promise<ActionResult> {
  const id = idSchema.parse(matchId);
  return runMutation(() => authenticatedRequest(`/admin/matches/${id}/start`, { method: "POST" }));
}

export async function finishMatch(matchId: number): Promise<ActionResult> {
  const id = idSchema.parse(matchId);
  return runMutation(() => authenticatedRequest(`/admin/matches/${id}/finish`, { method: "POST" }));
}

export async function addGoal(
  matchId: number,
  goal: z.infer<typeof goalSchema>,
): Promise<ActionResult> {
  const id = idSchema.parse(matchId);
  const body = goalSchema.parse(goal);
  return runMutation(() =>
    authenticatedRequest(`/admin/matches/${id}/goals`, { method: "POST", body }),
  );
}

export async function undoGoal(matchId: number, goalId: number): Promise<ActionResult> {
  const id = idSchema.parse(matchId);
  const goal = idSchema.parse(goalId);
  return runMutation(() =>
    authenticatedRequest(`/admin/matches/${id}/goals/${goal}`, { method: "DELETE" }),
  );
}
