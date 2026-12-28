import { describe, expect, it } from "vitest";

import type { MatchShort, MatchStatus } from "@/types/api";

import { pickFeaturedMatch } from "./featured-match";

const now = new Date("2026-05-10T12:00:00Z");

function match(id: number, status: MatchStatus, kickoff: string): MatchShort {
  return { id, status, kickoff, location: "Aluche", home_goals: 0, away_goals: 0 };
}

describe("pickFeaturedMatch", () => {
  it("prefers the match in play", () => {
    const matches = [
      match(1, "scheduled", "2026-05-11T10:00:00Z"),
      match(2, "in_progress", "2026-05-10T11:00:00Z"),
    ];
    expect(pickFeaturedMatch(matches, now)?.id).toBe(2);
  });

  it("falls back to the soonest upcoming match", () => {
    const matches = [
      match(1, "scheduled", "2026-06-01T10:00:00Z"),
      match(2, "scheduled", "2026-05-17T10:00:00Z"),
      match(3, "scheduled", "2026-05-03T10:00:00Z"),
      match(4, "postponed", "2026-05-12T10:00:00Z"),
    ];
    expect(pickFeaturedMatch(matches, now)?.id).toBe(2);
  });

  it("returns null when nothing is scheduled", () => {
    expect(pickFeaturedMatch([match(1, "completed", "2026-05-01T10:00:00Z")], now)).toBeNull();
  });
});
