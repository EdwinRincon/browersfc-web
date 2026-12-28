import type { MatchPlayer } from "@/types/api";

/** What a player did in a match. */
export type PlayerLine = Pick<
  MatchPlayer,
  "minutes_played" | "goals" | "assists" | "saves" | "yellow_cards" | "red_cards" | "rating"
>;

export type StatName = keyof PlayerLine;

/** Highest value that the API accepts for each statistic. */
export const STAT_LIMITS: Record<StatName, number> = {
  minutes_played: 120,
  goals: 99,
  assists: 99,
  saves: 99,
  yellow_cards: 2,
  red_cards: 1,
  rating: 100,
};

export const EMPTY_LINE: PlayerLine = {
  minutes_played: 0,
  goals: 0,
  assists: 0,
  saves: 0,
  yellow_cards: 0,
  red_cards: 0,
  rating: null,
};

/** Applies the text of an input, always leaving a value that the API accepts. */
export function setStat(line: PlayerLine, name: StatName, text: string): PlayerLine {
  const value = Math.trunc(Number(text));
  if (text.trim() === "" || Number.isNaN(value)) {
    return { ...line, [name]: name === "rating" ? null : 0 };
  }
  return { ...line, [name]: Math.min(Math.max(value, 0), STAT_LIMITS[name]) };
}
