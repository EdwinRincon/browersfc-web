import "server-only";

import { cookies } from "next/headers";

import { SESSION_COOKIE, SIGNED_IN_COOKIE } from "./constants";

export async function setSessionCookies(token: string, maxAge: number): Promise<void> {
  const store = await cookies();
  const options = {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  } as const;

  store.set(SESSION_COOKIE, token, { ...options, httpOnly: true });
  store.set(SIGNED_IN_COOKIE, "1", options);
}

export async function deleteSessionCookies(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(SIGNED_IN_COOKIE);
}
