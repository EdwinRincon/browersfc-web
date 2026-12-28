import { z } from "zod";

import { PLAYER_POSITIONS } from "@/types/api";

import { STARTER_COUNT } from "./board";

const lineupEntrySchema = z.object({
  player_id: z.int().positive(),
  position: z.enum(PLAYER_POSITIONS),
  starting: z.boolean(),
});

export const matchLineupSchema = z.object({
  matchId: z.int().positive(),
  entries: z
    .array(lineupEntrySchema)
    .max(50)
    .refine((entries) => entries.filter((entry) => entry.starting).length === STARTER_COUNT, {
      error: `La alineación necesita ${STARTER_COUNT} titulares`,
    })
    .refine((entries) => new Set(entries.map((entry) => entry.player_id)).size === entries.length, {
      error: "Hay jugadores repetidos en la alineación",
    }),
});

export type MatchLineupInput = z.input<typeof matchLineupSchema>;
