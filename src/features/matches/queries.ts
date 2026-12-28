import "server-only";

import { getPublic, getPublicList } from "@/lib/api/public";
import type { Match, Team } from "@/types/api";

const MATCH_LIMIT = 100;

/** Matches of the club, or of the whole league until a team is marked as the club, newest first. */
export async function getClubMatches(): Promise<Match[]> {
  const club = await getPublic<Team>("/club");
  return getPublicList<Match>("/matches", {
    team_id: club?.id,
    page: 0,
    pageSize: MATCH_LIMIT,
    sort: "kickoff",
    order: "desc",
  });
}
