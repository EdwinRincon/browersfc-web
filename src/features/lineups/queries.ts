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

/** Players that can be in a lineup of the season, by squad number. */
export async function getSeasonSquad(season: number): Promise<PlayerShort[]> {
  const members = await squadsResource.listAll({
    sort: "squad_number",
    order: "asc",
    filters: { season },
  });
  return members.map((member) => member.player);
}
