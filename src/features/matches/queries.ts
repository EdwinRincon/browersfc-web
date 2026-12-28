import "server-only";

import { getClubTeamId } from "@/config/club";
import { getPublicList } from "@/lib/api/public";
import type { Match } from "@/types/api";

const MATCH_LIMIT = 100;

/** Matches of the club, or of the whole league when its team is not configured, newest first. */
export async function getClubMatches(): Promise<Match[]> {
  const teamId = getClubTeamId();
  const path = teamId === null ? "/matches" : `/teams/${teamId}/matches`;
  return getPublicList<Match>(path, {
    page: 0,
    pageSize: MATCH_LIMIT,
    sort: "kickoff",
    order: "desc",
  });
}
