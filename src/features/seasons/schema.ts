import { z } from "zod";

import { date, integer } from "@/lib/validation/fields";

export const seasonSchema = z
  .object({
    year: integer({ min: 1999, max: 2100 }),
    start_date: date,
    end_date: date,
  })
  .refine((season) => season.start_date < season.end_date, {
    path: ["end_date"],
    error: "La fecha de fin debe ser posterior a la de inicio",
  });
