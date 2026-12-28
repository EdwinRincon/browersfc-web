import { z } from "zod";

import {
  choice,
  dateTime,
  integer,
  optionalReference,
  reference,
  text,
} from "@/lib/validation/fields";
import { MATCH_STATUSES } from "@/types/api";

const goals = integer({ max: 99 });

export const matchSchema = z
  .object({
    status: choice(MATCH_STATUSES),
    kickoff: dateTime,
    location: text({ max: 35 }),
    season_id: reference,
    home_team_id: reference,
    away_team_id: reference,
    home_goals: goals,
    away_goals: goals,
    mvp_player_id: optionalReference,
  })
  .refine((match) => match.home_team_id !== match.away_team_id, {
    path: ["away_team_id"],
    error: "Los dos equipos deben ser distintos",
  });
