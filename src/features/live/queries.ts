import "server-only";

import { getSchedule } from "@/features/matches/queries";
import { getPublic } from "@/lib/api/public";
import type { Goal, Match } from "@/types/api";

/** The match in play, the next one or, without them, the last result. */
export async function getMatchToFollow(): Promise<{ match: Match; goals: Goal[] } | null> {
  const { featured, results } = await getSchedule();
  const match = featured ?? results[0];
  if (!match) return null;
  return { match, goals: (await getPublic<Goal[]>(`/matches/${match.id}/goals`)) ?? [] };
}
