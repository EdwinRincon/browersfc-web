import { z } from "zod";

import { optionalText, optionalUrl, text } from "@/lib/validation/fields";

export const teamSchema = z.object({
  full_name: text({ min: 2, max: 35 }),
  short_name: optionalText({ min: 2, max: 5 }),
  shield: optionalUrl,
  is_club: z.boolean(),
});
