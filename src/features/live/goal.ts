import type { Goal, Match, TeamShort } from "@/types/api";

export function goalTeam(
  goal: Pick<Goal, "team_id">,
  match: Pick<Match, "home_team" | "away_team">,
): TeamShort {
  return goal.team_id === match.home_team.id ? match.home_team : match.away_team;
}
