import { z } from "zod";

import { integer, reference } from "@/lib/validation/fields";

const count = integer({ max: 999 });

export const teamStatsSchema = z.object({
  team_id: reference,
  season_id: reference,
  wins: count,
  draws: count,
  losses: count,
  goals_for: count,
  goals_against: count,
  points: count,
  rank: count,
});
