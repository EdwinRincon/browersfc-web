import { z } from "zod";

import { hexColor, optionalReference, text, url } from "@/lib/validation/fields";

export const teamSchema = z
  .object({
    full_name: text({ min: 2, max: 35 }),
    short_name: text({ min: 2, max: 5 }),
    primary_color: hexColor,
    secondary_color: hexColor,
    shield: url,
    next_match_id: optionalReference,
  })
  .refine((team) => team.primary_color.toLowerCase() !== team.secondary_color.toLowerCase(), {
    path: ["secondary_color"],
    error: "Los dos colores deben ser distintos",
  });
