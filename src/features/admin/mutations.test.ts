import { refresh, revalidateTag } from "next/cache";
import { beforeEach, expect, test, vi } from "vitest";

import { ApiError } from "@/lib/api/error";

import { runMutation, runRequest } from "./mutations";

vi.mock("next/cache", () => ({
  refresh: vi.fn(),
  revalidateTag: vi.fn(),
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));

beforeEach(() => vi.clearAllMocks());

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

test("a conflict reloads the page, because it shows old data", async () => {
  const conflict = new ApiError(409, { reason: "match_changed" });
  const result = await runMutation(() => Promise.reject(conflict));
  expect(result).toMatchObject({ ok: false, message: expect.stringContaining("Vuelve a abrirlo") });
  expect(refresh).toHaveBeenCalledOnce();
  expect(revalidateTag).not.toHaveBeenCalled();
});
