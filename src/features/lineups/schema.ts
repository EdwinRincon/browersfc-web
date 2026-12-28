import { z } from "zod";

import { PLAYER_POSITIONS } from "@/types/api";

import { STARTER_COUNT } from "./board";
import { STAT_LIMITS } from "./player-line";

const id = z.int().positive();
const stat = (max: number) => z.int().min(0).max(max);

const matchPlayerSchema = z.object({
  player_id: id,
  position: z.enum(PLAYER_POSITIONS),
  starting: z.boolean(),
  goals: stat(STAT_LIMITS.goals),
  assists: stat(STAT_LIMITS.assists),
  saves: stat(STAT_LIMITS.saves),
  yellow_cards: stat(STAT_LIMITS.yellow_cards),
  red_cards: stat(STAT_LIMITS.red_cards),
  rating: stat(STAT_LIMITS.rating).nullable(),
});

/** Everything that the API stores about the players of a match, saved together. */
export const matchPlayersSchema = z
  .object({
    players: z
      .array(matchPlayerSchema)
      .max(100)
      .refine((players) => new Set(players.map((p) => p.player_id)).size === players.length, {
        error: "Hay jugadores repetidos en la alineación",
      })
      .refine((players) => players.filter((p) => p.starting).length <= STARTER_COUNT, {
        error: `Puede haber ${STARTER_COUNT} titulares como máximo`,
      }),
    mvp_player_id: id.nullable(),
    /** The one of the match when its players were read. */
    updated_at: z.iso.datetime({ offset: true }),
  })
  .refine(
    ({ players, mvp_player_id }) =>
      mvp_player_id === null || players.some((player) => player.player_id === mvp_player_id),
    { error: "El MVP tiene que estar en la alineación" },
  );

export type MatchPlayersInput = z.input<typeof matchPlayersSchema>;
