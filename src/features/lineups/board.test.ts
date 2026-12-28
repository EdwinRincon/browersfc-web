import { describe, expect, it } from "vitest";

import type { Lineup, PlayerPosition, PlayerShort } from "@/types/api";

import {
  createBoard,
  FORMATIONS,
  planLineupChanges,
  selectedPlayers,
  setSlot,
  starterCount,
  toLineupEntries,
} from "./board";

function lineup(id: number, playerId: number, position: PlayerPosition, starting = true): Lineup {
  return {
    id,
    position,
    starting,
    player_id: playerId,
    player: { id: playerId, nick_name: `Player ${playerId}`, position },
    match_id: 1,
    match: {
      id: 1,
      status: "scheduled",
      kickoff: "2026-05-10T12:00:00Z",
      location: "Aluche",
      home_goals: 0,
      away_goals: 0,
    },
    created_at: "",
    updated_at: "",
  };
}

const saved231 = FORMATIONS["2-3-1"].map((slot, index) =>
  lineup(index + 1, index + 10, slot.position),
);
const players: PlayerShort[] = Array.from({ length: 20 }, (_, index) => ({
  id: index + 10,
  nick_name: `Player ${index + 10}`,
  position: "del",
}));

describe("createBoard", () => {
  it("starts empty", () => {
    const board = createBoard([]);
    expect(starterCount(board)).toBe(0);
    expect(board.starters).toHaveLength(7);
    expect(board.substitutes).toHaveLength(7);
  });

  it("recognizes the formation of the saved lineup", () => {
    const board = createBoard(saved231);
    expect(board.formation).toBe("2-3-1");
    expect(board.starters).toEqual([10, 11, 12, 13, 14, 15, 16]);
  });

  it("keeps starters whose position has no slot in the formation", () => {
    const board = createBoard([lineup(1, 10, "por"), lineup(2, 11, "deli")]);
    expect(starterCount(board)).toBe(2);
  });

  it("never drops players, even with more substitutes than slots", () => {
    const substitutes = Array.from({ length: 9 }, (_, i) => lineup(i + 20, i + 20, "del", false));
    expect(selectedPlayers(createBoard([...saved231, ...substitutes])).size).toBe(16);
  });
});

describe("planLineupChanges", () => {
  it("writes nothing when the lineup did not change", () => {
    const entries = toLineupEntries(createBoard(saved231), players);
    expect(planLineupChanges(saved231, entries)).toEqual({ create: [], update: [], remove: [] });
  });

  it("creates, updates and removes only what changed", () => {
    let board = createBoard(saved231);
    // Player 16 goes to the bench and a new player takes the place
    board = setSlot(board, { group: "starters", index: 6 }, 20);
    board = setSlot(board, { group: "substitutes", index: 0 }, 16);
    // Player 10 leaves the lineup and a new player takes the place
    board = setSlot(board, { group: "starters", index: 0 }, 21);

    expect(planLineupChanges(saved231, toLineupEntries(board, players))).toEqual({
      create: [
        { player_id: 21, position: "por", starting: true },
        { player_id: 20, position: "del", starting: true },
      ],
      update: [{ id: 7, entry: { player_id: 16, position: "del", starting: false } }],
      remove: [1],
    });
  });
});
