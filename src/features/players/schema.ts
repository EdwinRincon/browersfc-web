import { z } from "zod";

import { choice, countryCode, integer, optionalCountryCode, text } from "@/lib/validation/fields";
import { PLAYER_FEET, PLAYER_POSITIONS } from "@/types/api";

export const playerSchema = z.object({
  nick_name: text({ min: 2, max: 20 }),
  squad_number: integer({ min: 1, max: 99 }),
  position: choice(PLAYER_POSITIONS),
  foot: choice(PLAYER_FEET),
  age: integer({ min: 16, max: 50 }),
  height: integer({ min: 100, max: 220 }),
  country_iso2: countryCode,
  secondary_country_iso2: optionalCountryCode,
  rating: integer({ max: 100 }),
  injured: z.boolean(),
  career_summary: z.string().trim().max(1000),
});
