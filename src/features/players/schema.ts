import { z } from "zod";

import { ageAt } from "@/lib/dates";
import {
  choice,
  countryCode,
  integer,
  optionalCountryCode,
  optionalDate,
  text,
} from "@/lib/validation/fields";
import { PLAYER_FEET, PLAYER_POSITIONS } from "@/types/api";

/** The API has the same limits. They catch typing errors. */
const MIN_AGE = 16;
const MAX_AGE = 79;

function isPlayerAge(birthDate: string): boolean {
  const age = ageAt(birthDate, new Date());
  return age >= MIN_AGE && age <= MAX_AGE;
}

export const playerSchema = z.object({
  nick_name: text({ min: 2, max: 20 }),
  position: choice(PLAYER_POSITIONS),
  foot: choice(PLAYER_FEET),
  birth_date: optionalDate.refine((value) => value === null || isPlayerAge(value), {
    error: `La edad debe estar entre ${MIN_AGE} y ${MAX_AGE} años`,
  }),
  height: integer({ min: 100, max: 220 }),
  country_iso2: countryCode,
  secondary_country_iso2: optionalCountryCode,
  injured: z.boolean(),
  career_summary: z.string().trim().max(1000),
});
