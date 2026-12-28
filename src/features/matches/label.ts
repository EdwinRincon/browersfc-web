import type { Match } from "@/types/api";

export function matchLabel(match: Pick<Match, "home_team" | "away_team">): string {
  return `${match.home_team.short_name} - ${match.away_team.short_name}`;
}
