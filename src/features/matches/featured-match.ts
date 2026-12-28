import type { MatchShort } from "@/types/api";

/** Picks the match in play or, if there is none, the next scheduled one. */
export function pickFeaturedMatch<T extends MatchShort>(
  matches: readonly T[],
  now: Date,
): T | null {
  const live = matches.find((match) => match.status === "in_progress");
  if (live) return live;

  const upcoming = matches
    .filter((match) => match.status === "scheduled" && new Date(match.kickoff) >= now)
    .sort((a, b) => Date.parse(a.kickoff) - Date.parse(b.kickoff));
  return upcoming[0] ?? null;
}

/** The score means nothing until the match starts. */
export function hasScore(match: Pick<MatchShort, "status">): boolean {
  return match.status === "in_progress" || match.status === "completed";
}
