import type { NextRequest } from "next/server";

import { callGoogleAuth, redirectToLogin, redirectWithCookies } from "@/lib/auth/google";

/** Google sends the browser back here. The API answers with a redirect and the session cookie. */
export async function GET(request: NextRequest) {
  const response = await callGoogleAuth("/users/auth/google/callback", request);
  if (!response || response.status >= 500) return redirectToLogin("unavailable");
  if (response.status === 403) return redirectToLogin("not_allowed");
  if (response.status !== 302) return redirectToLogin("oauth_failed");

  return redirectWithCookies("/login", response);
}
