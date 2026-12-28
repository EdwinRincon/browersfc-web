import type { NextRequest } from "next/server";

import { callGoogleAuth, redirectToLogin, redirectWithCookies } from "@/lib/auth/google";

/** Starts the Google login: the API returns the Google URL and sets the cookies of the flow. */
export async function GET(request: NextRequest) {
  const response = await callGoogleAuth("/users/auth/google", request);
  if (!response?.ok) return redirectToLogin("unavailable");

  const { data } = (await response.json()) as { data: { url: string } };
  return redirectWithCookies(data.url, response);
}
