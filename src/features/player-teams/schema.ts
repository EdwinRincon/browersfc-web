import { z } from "zod";

import { date, optionalDate, reference } from "@/lib/validation/fields";

export const playerTeamSchema = z
  .object({
    player_id: reference,
    team_id: reference,
    season_id: reference,
    start_date: date,
    end_date: optionalDate,
  })
  .refine(({ start_date, end_date }) => !end_date || start_date < end_date, {
    path: ["end_date"],
    error: "La fecha de fin debe ser posterior a la de inicio",
  });
