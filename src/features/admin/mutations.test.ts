import { updateTag } from "next/cache";
import { beforeEach, expect, test, vi } from "vitest";

import { ApiError } from "@/lib/api/error";

import { runMutation, runRequest } from "./mutations";

vi.mock("next/cache", () => ({ updateTag: vi.fn(), cacheLife: vi.fn(), cacheTag: vi.fn() }));

beforeEach(() => vi.mocked(updateTag).mockClear());

test("only a successful write renews the public pages", async () => {
  await runRequest(async () => "challenge", "Error");
  await runMutation(() => Promise.reject(new ApiError(400)));
  expect(updateTag).not.toHaveBeenCalled();

  await runMutation(async () => {});
  expect(updateTag).toHaveBeenCalledOnce();
});

test("explains that there were too many attempts", async () => {
  const result = await runRequest(() => Promise.reject(new ApiError(429)), "Error");
  expect(result).toMatchObject({
    ok: false,
    status: 429,
    message: expect.stringContaining("Demasiados intentos"),
  });
});
