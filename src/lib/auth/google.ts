import "server-only";

import { NextResponse, type NextRequest } from "next/server";

import { API_BASE_URL } from "@/config/api";

import type { LoginError } from "./login-errors";

const REQUEST_TIMEOUT_MS = 20_000;

/**
 * Calls a step of the API's Google login for the browser, forwarding the cookies of the flow.
 * Returns `null` when the API is unreachable.
 */
export async function callGoogleAuth(
  path: "/users/auth/google" | "/users/auth/google/callback",
  request: NextRequest,
): Promise<Response | null> {
  const url = `${API_BASE_URL}${path}${request.nextUrl.search}`;
  const headers = { Cookie: request.headers.get("cookie") ?? "" };

  try {
    return await fetch(url, {
      headers,
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    console.error("Could not reach the API to log in", error);
    return null;
  }
}

/** Redirects the browser and gives it the cookies set by the API. */
export function redirectWithCookies(location: string, apiResponse: Response): NextResponse {
  const response = redirectTo(location);
  for (const cookie of apiResponse.headers.getSetCookie()) {
    response.headers.append("Set-Cookie", cookie);
  }
  return response;
}

export function redirectToLogin(error: LoginError): NextResponse {
  return redirectTo(`/login?error=${error}`);
}

/** Relative locations stay correct behind a reverse proxy, unlike URLs built from the request. */
function redirectTo(location: string): NextResponse {
  return new NextResponse(null, { status: 303, headers: { Location: location } });
}
