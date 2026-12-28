import { LATE_MS } from "@/features/live/follow";
import { dayAndMonth, daysUntil, weekday } from "@/lib/dates";
import type { Match, MatchShort } from "@/types/api";

import { matchLabel } from "./label";

export interface Schedule<T extends MatchShort> {
  /** The match in play or, if there is none, the next one that has a date. */
  featured: T | null;
  /** In play or to be played, the soonest first. */
  upcoming: T[];
  /** The newest first. */
  results: T[];
}

export function buildSchedule<T extends MatchShort>(matches: readonly T[], now: Date): Schedule<T> {
  const byKickoff = matches.toSorted((a, b) => Date.parse(a.kickoff) - Date.parse(b.kickoff));
  // A match can start late, and until then it is still the next one
  const earliest = now.getTime() - LATE_MS;
  const upcoming = byKickoff.filter(
    ({ status, kickoff }) =>
      status === "in_progress" || (status !== "completed" && Date.parse(kickoff) >= earliest),
  );
  return {
    featured:
      upcoming.find(({ status }) => status === "in_progress") ??
      upcoming.find(({ status }) => status === "scheduled") ??
      null,
    upcoming,
    results: byKickoff.filter(({ status }) => status === "completed").toReversed(),
  };
}

/** The score means nothing until the match starts. */
export function hasScore(match: Pick<MatchShort, "status">): boolean {
  return match.status === "in_progress" || match.status === "completed";
}

type Sides = Pick<Match, "home_team" | "away_team">;

function clubSide({ home_team, away_team }: Sides): "home" | "away" | null {
  if (home_team.is_club) return "home";
  return away_team.is_club ? "away" : null;
}

/** The rival, or both teams when our club does not play. */
export function rivalName(match: Sides): string {
  const side = clubSide(match);
  if (!side) return matchLabel(match);
  return side === "home" ? match.away_team.full_name : match.home_team.full_name;
}

/** Where the club plays, for example "en casa". Empty when it does not play. */
export function venue(match: Sides): string {
  const side = clubSide(match);
  if (!side) return "";
  return side === "home" ? "en casa" : "fuera";
}

/** Result for the club, for example "Victoria en casa". */
export function outcome(match: Match): string {
  const side = clubSide(match);
  if (!side) return "Finalizado";

  const difference = (match.home_goals - match.away_goals) * (side === "home" ? 1 : -1);
  const result = difference > 0 ? "Victoria" : difference < 0 ? "Derrota" : "Empate";
  return `${result} ${venue(match)}`;
}

/** Title of the home page, from the next match. */
export function headline(match: Match | null, now: Date): string {
  if (!match) return "Volvemos pronto";
  if (match.status === "in_progress") return "Estamos jugando";

  const days = daysUntil(match.kickoff, now);
  if (days > 6) return `Jugamos el ${dayAndMonth(match.kickoff)}`;
  const day = days <= 0 ? "Hoy" : days === 1 ? "Mañana" : `El ${weekday(match.kickoff)}`;
  return `${day} jugamos ${venue(match)}`.trimEnd();
}
