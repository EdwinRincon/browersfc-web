import { describe, expect, it } from "vitest";

import { listQuery, parseListParams, pickSeason, type Sorting } from "./list-params";

const sorting: Sorting = { keys: ["name", "age"], sort: "name", order: "asc" };

describe("parseListParams", () => {
  it("uses the defaults without search params", () => {
    expect(parseListParams({}, sorting)).toMatchObject({ page: 1, sort: "name", order: "asc" });
  });

  it("reads valid values", () => {
    expect(parseListParams({ page: "3", sort: "age", order: "desc" }, sorting)).toEqual({
      page: 3,
      sort: "age",
      order: "desc",
    });
  });

  // The API answers 500 to unknown sort keys
  it("ignores values that the API would reject", () => {
    const params = parseListParams({ page: "-1", sort: "password", order: "x" }, sorting);
    expect(params).toMatchObject({ page: 1, sort: "name", order: "asc" });
  });
});

describe("pickSeason", () => {
  const seasons = [
    { id: 1, year: 2024, is_current: false },
    { id: 2, year: 2025, is_current: true },
    { id: 3, year: 2026, is_current: false },
  ];

  it("prefers the season in the URL and falls back to the current one", () => {
    expect(pickSeason(seasons, "1")?.id).toBe(1);
    expect(pickSeason(seasons, undefined)?.id).toBe(2);
    expect(pickSeason(seasons, "99")?.id).toBe(2);
  });

  it("uses the newest season when none is the current one", () => {
    const past = seasons.map((season) => ({ ...season, is_current: false }));
    expect(pickSeason(past, undefined)?.id).toBe(3);
    expect(pickSeason([], undefined)).toBeUndefined();
  });
});

describe("listQuery", () => {
  it("keeps the filters, and leaves out those without a value", () => {
    const params = { page: 2, sort: "name", order: "asc" } as const;
    expect(listQuery({ ...params, filters: { season: 3, team: undefined } })).toBe(
      "?season=3&page=2&sort=name&order=asc",
    );
  });
});
