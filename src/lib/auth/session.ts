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

/** What the menu shows of the user. */
export interface Account {
  name: string;
  email: string;
  image?: string;
  canAdminister: boolean;
}

/** Returns the account in use. The pages must keep working, as for a visitor, without the API. */
export async function getAccount(): Promise<Account | null> {
  try {
    const user = await getCurrentUser();
    return (
      user && {
        name: `${user.name} ${user.last_name}`,
        email: user.username,
        image: user.img_profile,
        canAdminister: isAdmin(user),
      }
    );
  } catch (error) {
    if (isApiError(error)) return null;
    throw error;
  }
}

/** Page where users start after logging in. */
export function homePath(user: User) {
  return isAdmin(user) ? "/admin/users" : "/broadcast";
}

/** Guards the pages of the team. */
export async function requireUser(): Promise<User> {
  return (await getCurrentUser()) ?? redirect("/login");
}

/** Guards the admin pages. The API enforces the role again on every admin request. */
export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (!isAdmin(user)) redirect("/");
  return user;
}
