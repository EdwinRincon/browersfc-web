import type { MatchStatus } from "@/types/api";

const MINUTE_MS = 60_000;
/** Followers may arrive before the match starts, and it may start late. */
const EARLY_MS = 30 * MINUTE_MS;
export const LATE_MS = 3 * 60 * MINUTE_MS;

/** Whether a match is in play or about to start, so that its score can change at any moment. */
export function canChange(status: MatchStatus, kickoff: string, now: Date): boolean {
  if (status === "in_progress") return true;
  if (status === "completed" || status === "cancelled") return false;

  const sinceKickoff = now.getTime() - Date.parse(kickoff);
  return sinceKickoff >= -EARLY_MS && sinceKickoff <= LATE_MS;
}
