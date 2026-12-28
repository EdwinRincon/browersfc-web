import { z } from "zod";

import { optionalInteger, reference } from "@/lib/validation/fields";

export const squadMemberSchema = z.object({
  player_id: reference,
  season_id: reference,
  squad_number: optionalInteger({ min: 1, max: 99 }),
});

/** Only the number can change. For the rest, the player is removed and added again. */
export const squadMemberUpdateSchema = squadMemberSchema.pick({ squad_number: true });
