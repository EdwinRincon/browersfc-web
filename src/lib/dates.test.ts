import { describe, expect, it } from "vitest";

import {
  ageAt,
  formatDate,
  fromDateInput,
  fromDateTimeInput,
  toDateInput,
  toDateTimeInput,
} from "./dates";

describe("calendar dates", () => {
  it("round-trips through a date input", () => {
    expect(toDateInput(fromDateInput("2026-08-01"))).toBe("2026-08-01");
  });

  it("treats the empty Go date as missing", () => {
    expect(toDateInput("0001-01-01T00:00:00Z")).toBe("");
    expect(formatDate("0001-01-01T00:00:00Z")).toBe("—");
    expect(formatDate(undefined)).toBe("—");
  });
});

describe("instants in the club's time zone", () => {
  it.each([
    ["winter time", "2026-01-15T18:30", "2026-01-15T17:30:00.000Z"],
    ["summer time", "2026-07-15T18:30", "2026-07-15T16:30:00.000Z"],
    ["the day the clocks go forward", "2026-03-29T12:00", "2026-03-29T10:00:00.000Z"],
    ["just after the clocks go forward", "2026-03-29T03:30", "2026-03-29T01:30:00.000Z"],
    ["the day the clocks go back", "2026-10-25T12:00", "2026-10-25T11:00:00.000Z"],
    ["midnight", "2026-01-15T00:00", "2026-01-14T23:00:00.000Z"],
  ])("converts %s in both directions", (_, input, instant) => {
    expect(fromDateTimeInput(input)).toBe(instant);
    expect(toDateTimeInput(instant)).toBe(input);
  });
});

describe("ageAt", () => {
  it.each([
    ["2026-05-09", 25],
    ["2026-05-10", 26],
    ["2026-12-01", 26],
  ])("counts the birthday on %s", (day, age) => {
    expect(ageAt("2000-05-10T00:00:00Z", new Date(day))).toBe(age);
  });
});
