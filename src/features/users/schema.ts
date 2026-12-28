import { z } from "zod";

import { optionalDate, optionalUrl, reference, text } from "@/lib/validation/fields";

const name = text({ min: 2, max: 35 });

export const userSchema = z.object({
  username: z.email().max(50),
  name,
  last_name: name,
  role_id: reference,
  birthdate: optionalDate,
  img_profile: optionalUrl,
  img_banner: optionalUrl,
});
