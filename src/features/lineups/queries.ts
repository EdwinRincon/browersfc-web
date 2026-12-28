import "server-only";

import { squadsResource } from "@/features/squads/resource";
import { authenticatedRequest } from "@/lib/auth/session";
import { isApiError } from "@/lib/api/error";
import type { Match, MatchPlayer, PlayerShort } from "@/types/api";

export async function getMatch(id: number): Promise<Match | null> {
  try {
    return await authenticatedRequest<Match>(`/matches/${id}`);
  } catch (error) {
    if (isApiError(error, 404)) return null;
    throw error;
  }
}

export async function getMatchPlayers(matchId: number): Promise<MatchPlayer[]> {
  return authenticatedRequest<MatchPlayer[]>(`/matches/${matchId}/players`);
}

/** Players that a team can line up in a season, by squad number. */
export async function getTeamSquad(season: number, team: number): Promise<PlayerShort[]> {
  const places = await squadsResource.listAll({
    sort: "squad_number",
    order: "asc",
    filters: { season, team },
  });
  return places.map((place) => place.player);
}
