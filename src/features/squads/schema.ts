import { z } from "zod";

import { optionalInteger, reference } from "@/lib/validation/fields";

export const squadPlaceSchema = z.object({
  player_id: reference,
  team_id: reference,
  season_id: reference,
  squad_number: optionalInteger({ min: 1, max: 99 }),
});

/** Only the number can change. For the rest, the place is deleted and added again. */
export const squadPlaceUpdateSchema = squadPlaceSchema.pick({ squad_number: true });
