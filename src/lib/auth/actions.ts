"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { apiRequest } from "@/lib/api/client";
import { isApiError } from "@/lib/api/error";

import { SESSION_COOKIE } from "./constants";
import { getSessionToken } from "./session";

export async function logout(): Promise<void> {
  const token = await getSessionToken();

  if (token) {
    try {
      await apiRequest("/users/auth/logout", { method: "POST", token });
    } catch (error) {
      // The local session must end even if the API could not revoke the token
      if (!isApiError(error)) throw error;
      console.error("Could not revoke the session in the API", error.status);
    }
  }

  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}
