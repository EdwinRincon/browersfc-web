import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { apiRequest, type ApiRequestOptions } from "@/lib/api/client";
import { isApiError } from "@/lib/api/error";
import type { User } from "@/types/api";

import { SESSION_COOKIE } from "./constants";

const ADMIN_ROLE = "admin";

export async function getSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

/** Calls the API as the current user. Sends the user to log in when the session has expired. */
export async function authenticatedRequest<T>(
  path: string,
  options: Omit<ApiRequestOptions, "token"> = {},
): Promise<T> {
  const token = await getSessionToken();
  if (!token) redirect("/login");

  try {
    return await apiRequest<T>(path, { ...options, token });
  } catch (error) {
    if (isApiError(error, 401)) redirect("/login?error=session_expired");
    throw error;
  }
}

/** Returns the current user, or `null` for visitors and expired sessions. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = await getSessionToken();
  if (!token) return null;

  try {
    return await apiRequest<User>("/users/me", { token });
  } catch (error) {
    if (isApiError(error, 401)) return null;
    throw error;
  }
});

export function isAdmin(user: User): boolean {
  return user.role.name === ADMIN_ROLE;
}

/** Page where users start after logging in. */
export function homePath(user: User) {
  return isAdmin(user) ? "/admin/users" : "/";
}

/** Guards the admin pages. The API enforces the role again on every admin request. */
export async function requireAdmin(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isAdmin(user)) redirect("/");
  return user;
}
