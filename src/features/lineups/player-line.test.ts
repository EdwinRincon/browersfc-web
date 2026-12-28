import { describe, expect, it } from "vitest";

import { EMPTY_LINE, setStat } from "./player-line";

describe("setStat", () => {
  it.each([
    ["goals", "3", 3],
    ["goals", "", 0],
    ["goals", "-1", 0],
    ["goals", "1.9", 1],
    ["yellow_cards", "9", 2],
    ["rating", "0", 0],
    ["rating", "", null],
  ] as const)("turns %s «%s» into %s", (name, text, expected) => {
    expect(setStat({ ...EMPTY_LINE, rating: 50, goals: 7 }, name, text)[name]).toBe(expected);
  });
});
