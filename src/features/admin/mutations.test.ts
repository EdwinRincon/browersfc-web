import { revalidateTag } from "next/cache";
import { beforeEach, expect, test, vi } from "vitest";

import { ApiError } from "@/lib/api/error";

import { runMutation, runRequest } from "./mutations";

vi.mock("next/cache", () => ({
  refresh: vi.fn(),
  revalidateTag: vi.fn(),
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));

beforeEach(() => vi.mocked(revalidateTag).mockClear());

test("only a successful write renews the public pages", async () => {
  await runRequest(async () => "challenge", "Error");
  await runMutation(() => Promise.reject(new ApiError(400)));
  expect(revalidateTag).not.toHaveBeenCalled();

  await runMutation(async () => {});
  expect(revalidateTag).toHaveBeenCalledOnce();
});

test("explains that there were too many attempts", async () => {
  const result = await runRequest(() => Promise.reject(new ApiError(429)), "Error");
  expect(result).toMatchObject({
    ok: false,
    status: 429,
    message: expect.stringContaining("Demasiados intentos"),
  });
});
