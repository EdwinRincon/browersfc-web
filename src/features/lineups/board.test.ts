import { describe, expect, it } from "vitest";

import type { PlayerPosition, PlayerShort } from "@/types/api";

import {
  createBoard,
  FORMATIONS,
  selectedPlayers,
  setSlot,
  starterCount,
  toLineupEntries,
  type LineupPlayer,
} from "./board";

function lineup(id: number, position: PlayerPosition, starting = true): LineupPlayer {
  return { player: { id, nick_name: `Player ${id}`, position }, position, starting };
}

const saved231 = FORMATIONS["2-3-1"].map((slot, index) => lineup(index + 10, slot.position));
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
    const board = createBoard([lineup(10, "por"), lineup(11, "deli")]);
    expect(starterCount(board)).toBe(2);
  });

  it("never drops players, even with more substitutes than slots", () => {
    const substitutes = Array.from({ length: 9 }, (_, i) => lineup(i + 20, "del", false));
    expect(selectedPlayers(createBoard([...saved231, ...substitutes])).size).toBe(16);
  });
});

describe("toLineupEntries", () => {
  it("returns the saved lineup when nothing changed", () => {
    expect(toLineupEntries(createBoard(saved231), players)).toEqual(
      saved231.map(({ player, position }) => ({ player_id: player.id, position, starting: true })),
    );
  });

  it("gives starters the position of their slot and substitutes their usual one", () => {
    let board = createBoard(saved231);
    board = setSlot(board, { group: "starters", index: 0 }, 21);
    board = setSlot(board, { group: "substitutes", index: 0 }, 10);

    const entries = toLineupEntries(board, players);
    expect(entries).toHaveLength(8);
    expect(entries).toContainEqual({ player_id: 21, position: "por", starting: true });
    expect(entries).toContainEqual({ player_id: 10, position: "del", starting: false });
  });
});
