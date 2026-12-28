import { describe, expect, it } from "vitest";

import { parseListParams, type Sorting } from "./list-params";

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
