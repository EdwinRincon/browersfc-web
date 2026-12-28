import "server-only";

import { getPublic, getPublicList } from "@/lib/api/public";
import type { PublicPlayer } from "@/types/api";

const PLAYER_LIMIT = 100;

export async function getSquad(): Promise<PublicPlayer[]> {
  return getPublicList<PublicPlayer>("/players", {
    page: 0,
    pageSize: PLAYER_LIMIT,
    sort: "squad_number",
    order: "asc",
  });
}

export async function getPlayer(id: number): Promise<PublicPlayer | null> {
  return getPublic<PublicPlayer>(`/players/${id}`);
}
