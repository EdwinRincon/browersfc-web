import { z } from "zod";

import { PLAYER_POSITIONS } from "@/types/api";

import { STARTER_COUNT } from "./board";
import { STAT_LIMITS } from "./player-line";

const id = z.int().positive();
const stat = (max: number) => z.int().min(0).max(max);

const matchPlayerSchema = z.object({
  player_id: id,
  team_id: id,
  position: z.enum(PLAYER_POSITIONS),
  starting: z.boolean(),
  minutes_played: stat(STAT_LIMITS.minutes_played),
  goals: stat(STAT_LIMITS.goals),
  assists: stat(STAT_LIMITS.assists),
  saves: stat(STAT_LIMITS.saves),
  yellow_cards: stat(STAT_LIMITS.yellow_cards),
  red_cards: stat(STAT_LIMITS.red_cards),
  rating: stat(STAT_LIMITS.rating).nullable(),
});

function hasTooManyStarters(players: { team_id: number; starting: boolean }[]): boolean {
  const starters = Map.groupBy(
    players.filter((player) => player.starting),
    (player) => player.team_id,
  );
  return starters.values().some((team) => team.length > STARTER_COUNT);
}

/** Everything that the API stores about the players of a match, saved together. */
export const matchPlayersSchema = z
  .object({
    players: z
      .array(matchPlayerSchema)
      .max(100)
      .refine((players) => new Set(players.map((p) => p.player_id)).size === players.length, {
        error: "Hay jugadores repetidos en la alineación",
      })
      .refine((players) => !hasTooManyStarters(players), {
        error: `Cada equipo puede tener ${STARTER_COUNT} titulares como máximo`,
      }),
    mvp_player_id: id.nullable(),
  })
  .refine(
    ({ players, mvp_player_id }) =>
      mvp_player_id === null || players.some((player) => player.player_id === mvp_player_id),
    { error: "El MVP tiene que estar en la alineación" },
  );

export type MatchPlayersInput = z.input<typeof matchPlayersSchema>;
