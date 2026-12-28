import "server-only";

import { authenticatedRequest } from "@/lib/auth/session";
import type { Standing } from "@/types/api";

export async function getStandings(season: number): Promise<Standing[]> {
  return authenticatedRequest<Standing[]>(`/seasons/${season}/standings`);
}
