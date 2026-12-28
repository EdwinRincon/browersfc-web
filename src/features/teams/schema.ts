import { z } from "zod";

import { hexColor, text, url } from "@/lib/validation/fields";

export const teamSchema = z
  .object({
    full_name: text({ min: 2, max: 35 }),
    short_name: text({ min: 2, max: 5 }),
    primary_color: hexColor,
    secondary_color: hexColor,
    shield: url,
    is_club: z.boolean(),
  })
  .refine((team) => team.primary_color.toLowerCase() !== team.secondary_color.toLowerCase(), {
    path: ["secondary_color"],
    error: "Los dos colores deben ser distintos",
  });
