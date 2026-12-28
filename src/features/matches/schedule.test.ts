import { describe, expect, it } from "vitest";

import type { Match, MatchStatus, TeamShort } from "@/types/api";

import { buildSchedule, headline, outcome, rivalName } from "./schedule";

const club: TeamShort = { id: 1, full_name: "Browers FC", short_name: "", is_club: true };
const lions: TeamShort = { id: 2, full_name: "Leones FC", short_name: "", is_club: false };
const tigers: TeamShort = { id: 3, full_name: "Tigres CF", short_name: "", is_club: false };

function match(
  id: number,
  status: MatchStatus,
  kickoff: string,
  overrides: Partial<Match> = {},
): Match {
  return {
    id,
    status,
    kickoff,
    location: "Aluche",
    home_goals: 0,
    away_goals: 0,
    home_team: club,
    away_team: lions,
    season: { id: 1, year: 2025 },
    created_at: "",
    updated_at: "",
    ...overrides,
  };
}

const now = new Date("2026-05-10T12:00:00Z");
const ids = (matches: Match[]) => matches.map(({ id }) => id);

describe("buildSchedule", () => {
  it("separates and sorts the matches to play and the results", () => {
    const schedule = buildSchedule(
      [
        match(1, "scheduled", "2026-06-01T10:00:00Z"),
        match(2, "postponed", "2026-05-12T10:00:00Z"),
        match(3, "scheduled", "2026-05-17T10:00:00Z"),
        match(4, "scheduled", "2026-05-03T10:00:00Z"),
        match(5, "completed", "2026-04-01T10:00:00Z"),
        match(6, "completed", "2026-05-01T10:00:00Z"),
      ],
      now,
    );
    expect(ids(schedule.upcoming)).toEqual([2, 3, 1]);
    expect(ids(schedule.results)).toEqual([6, 5]);
    expect(schedule.featured?.id).toBe(3);
  });

  it("features the match in play, although it has already started", () => {
    const matches = [
      match(1, "scheduled", "2026-05-11T10:00:00Z"),
      match(2, "in_progress", "2026-05-10T11:00:00Z"),
    ];
    expect(buildSchedule(matches, now).featured?.id).toBe(2);
  });

  it("features a match that has not started on time", () => {
    const matches = [
      match(1, "scheduled", "2026-05-10T11:00:00Z"),
      match(2, "scheduled", "2026-05-17T10:00:00Z"),
    ];
    expect(buildSchedule(matches, now).featured?.id).toBe(1);
  });

  it("features nothing when no match has a date", () => {
    expect(buildSchedule([match(1, "completed", "2026-05-01T10:00:00Z")], now).featured).toBeNull();
  });
});

describe("the club in a match", () => {
  it("tells the rival and the result from its side", () => {
    const away = match(1, "completed", "2026-05-01T10:00:00Z", {
      home_team: lions,
      away_team: club,
      home_goals: 1,
      away_goals: 3,
    });
    expect(rivalName(away)).toBe("Leones FC");
    expect(outcome(away)).toBe("Victoria fuera");
    expect(outcome({ ...away, home_goals: 3 })).toBe("Empate fuera");
    expect(outcome(match(2, "completed", now.toISOString(), { away_goals: 1 }))).toBe(
      "Derrota en casa",
    );
  });

  it("names both teams when the club does not play", () => {
    const other = match(1, "completed", "2026-05-01T10:00:00Z", { home_team: tigers });
    expect(rivalName(other)).toBe("Tigres CF - Leones FC");
    expect(outcome(other)).toBe("Finalizado");
  });
});

describe("headline", () => {
  it.each([
    ["2026-05-10T18:00:00Z", "Hoy jugamos en casa"],
    // Already the next day in Madrid
    ["2026-05-10T22:30:00Z", "Mañana jugamos en casa"],
    ["2026-05-16T10:00:00Z", "El sábado jugamos en casa"],
    ["2026-05-17T10:00:00Z", "Jugamos el 17 de mayo"],
  ])("for a match on %s says %s", (kickoff, title) => {
    expect(headline(match(1, "scheduled", kickoff), now)).toBe(title);
  });

  it("covers a match in play and a calendar without matches", () => {
    expect(headline(match(1, "in_progress", now.toISOString()), now)).toBe("Estamos jugando");
    expect(headline(null, now)).toBe("Volvemos pronto");
  });
});
