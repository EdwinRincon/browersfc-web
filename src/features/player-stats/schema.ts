import { z } from "zod";

import { choice, integer, optionalReference, reference } from "@/lib/validation/fields";
import { PLAYER_POSITIONS } from "@/types/api";

const count = integer({ max: 99 });

export const playerStatSchema = z.object({
  player_id: reference,
  match_id: reference,
  season_id: reference,
  team_id: optionalReference,
  position: choice(PLAYER_POSITIONS),
  minutes_played: integer({ max: 120 }),
  goals: count,
  assists: count,
  saves: count,
  yellow_cards: integer({ max: 2 }),
  red_cards: integer({ max: 1 }),
  rating: integer({ max: 100 }),
  starting: z.boolean(),
  is_mvp: z.boolean(),
});

/** Existing statistics cannot move to another player, match or season. */
export const playerStatUpdateSchema = playerStatSchema.omit({
  player_id: true,
  match_id: true,
  season_id: true,
});
