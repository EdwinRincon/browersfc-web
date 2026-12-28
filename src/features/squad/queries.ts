import "server-only";

import { getPublic } from "@/lib/api/public";
import type { PlayerSeasonStats, PublicPlayer } from "@/types/api";

/** Players of the club in the current season, by squad number. */
export async function getSquad(): Promise<PlayerSeasonStats[]> {
  return (await getPublic<PlayerSeasonStats[]>("/club/squad")) ?? [];
}

export async function getPlayer(id: number): Promise<PublicPlayer | null> {
  return getPublic<PublicPlayer>(`/players/${id}`);
}
