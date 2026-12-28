import type { Match } from "@/types/api";

type Teams = Pick<Match, "home_team" | "away_team">;

export function matchLabel({ home_team, away_team }: Teams): string {
  return `${home_team.full_name} - ${away_team.full_name}`;
}

/** Whether our club plays the match. The others only count for the standings. */
export function isClubMatch({ home_team, away_team }: Teams): boolean {
  return home_team.is_club || away_team.is_club;
}
