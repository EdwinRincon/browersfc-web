import { z } from "zod";

import { date, optionalUrl, reference, text } from "@/lib/validation/fields";

export const articleSchema = z.object({
  title: text({ max: 100 }),
  content: text({ max: 50_000 }),
  date,
  season_id: reference,
  img_banner: optionalUrl,
});
