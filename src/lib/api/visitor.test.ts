import { getContext } from "@netlify/functions";
import { afterEach, expect, test, vi } from "vitest";

import { visitorHeaders } from "./visitor";

vi.mock("@netlify/functions", () => ({ getContext: vi.fn() }));

afterEach(() => vi.unstubAllEnvs());

test("sends the visitor only together with the secret", () => {
  vi.mocked(getContext).mockReturnValue({ ip: "198.51.100.1" } as ReturnType<typeof getContext>);
  vi.stubEnv("WEBSITE_SECRET", "");
  expect(visitorHeaders()).toEqual({});

  vi.stubEnv("WEBSITE_SECRET", "secret");
  expect(visitorHeaders()).toEqual({
    "X-Website-Secret": "secret",
    "X-Visitor-IP": "198.51.100.1",
  });
});

test("identifies the website when there is no visitor", () => {
  vi.mocked(getContext).mockImplementation(() => {
    throw new Error("outside a request");
  });
  vi.stubEnv("WEBSITE_SECRET", "secret");
  expect(visitorHeaders()).toEqual({ "X-Website-Secret": "secret" });
});
