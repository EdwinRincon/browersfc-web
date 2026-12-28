import { z } from "zod";

import { choice, dateTime, integer, optionalText, reference } from "@/lib/validation/fields";
import { MATCH_STATUSES } from "@/types/api";

const goals = integer({ max: 99 });

export const matchSchema = z
  .object({
    status: choice(MATCH_STATUSES),
    kickoff: dateTime,
    location: optionalText({ max: 35 }),
    season_id: reference,
    home_team_id: reference,
    away_team_id: reference,
    home_goals: goals,
    away_goals: goals,
    /** The one of the match when the form opened. A new match has none. */
    updated_at: z.string().transform((value) => value || undefined),
  })
  .refine((match) => match.home_team_id !== match.away_team_id, {
    path: ["away_team_id"],
    error: "Los dos equipos deben ser distintos",
  });
