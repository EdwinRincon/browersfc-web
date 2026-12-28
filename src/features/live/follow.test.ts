import { describe, expect, it } from "vitest";

import { canChange } from "./follow";

const kickoff = "2026-05-10T12:00:00Z";

describe("canChange", () => {
  it.each([
    ["scheduled", "2026-05-10T11:00:00Z", false],
    ["scheduled", "2026-05-10T11:40:00Z", true],
    ["scheduled", "2026-05-10T14:00:00Z", true],
    ["scheduled", "2026-05-10T16:00:00Z", false],
    ["in_progress", "2026-05-10T16:00:00Z", true],
    ["completed", "2026-05-10T12:30:00Z", false],
    ["cancelled", "2026-05-10T12:30:00Z", false],
  ] as const)("a %s match at %s: %s", (status, now, expected) => {
    expect(canChange(status, kickoff, new Date(now))).toBe(expected);
  });
});
