"use server";

import type {
  AuthenticationResponseJSON,
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
  RegistrationResponseJSON,
} from "@simplewebauthn/browser";
import { refresh } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import type { ActionResult, EntityId, Loaded } from "@/features/admin/action-result";
import { runRequest } from "@/features/admin/mutations";
import { apiRequest, requestSession } from "@/lib/api/client";
import { SESSION_COOKIE } from "@/lib/auth/constants";
import { authenticatedRequest, homePath } from "@/lib/auth/session";
import type { Invitation, User } from "@/types/api";

/**
 * Steps of the passkey operations. The API creates the options and verifies the answers of the
 * device; these actions only relay them, and keep the session token out of the browser's reach.
 */

interface Ceremony<TOptions> {
  challenge_id: string;
  options: TOptions;
}

export type LoginCeremony = Ceremony<PublicKeyCredentialRequestOptionsJSON>;
export type RegistrationCeremony = Ceremony<PublicKeyCredentialCreationOptionsJSON>;

const UNAVAILABLE = "El servidor no responde. Inténtalo de nuevo en unos minutos.";
const REJECTED = "No se ha podido comprobar la passkey. Inténtalo de nuevo.";
const INVALID_INVITATION =
  "Este enlace ha caducado o ya se ha usado. Pide otro a un administrador del equipo.";

async function load<T>(
  request: () => Promise<T>,
  messages: Record<number, string> = {},
): Promise<Loaded<T>> {
  const result = await runRequest(request, UNAVAILABLE);
  if (result.ok) return result;
  return { ...result, message: messages[result.status ?? 0] ?? result.message };
}

/** Runs a change in the devices of the user and shows it in the page. */
async function changePasskeys(
  request: () => Promise<void>,
  messages?: Record<number, string>,
): Promise<ActionResult> {
  const result = await load(request, messages);
  if (!result.ok) return result;

  refresh();
  return { ok: true };
}

async function startSession(path: string, body: unknown): Promise<string> {
  const session = await requestSession(path, body);
  (await cookies()).set(SESSION_COOKIE, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: session.maxAge,
  });
  return session.token;
}

/** Sends the user who has just logged in to their start page. */
async function redirectHome(token: string): Promise<never> {
  redirect(homePath(await apiRequest<User>("/users/me", { token })));
}

export async function beginLogin(): Promise<Loaded<LoginCeremony>> {
  return load(() => apiRequest("/auth/login/begin", { method: "POST" }));
}

export async function finishLogin(
  challengeId: string,
  credential: AuthenticationResponseJSON,
): Promise<ActionResult> {
  const session = await load(
    () => startSession("/auth/login/finish", { challenge_id: challengeId, credential }),
    { 401: "Esta passkey ya no da acceso. Pide una invitación a un administrador del equipo." },
  );
  return session.ok ? redirectHome(session.data) : session;
}

export async function beginInvitation(token: string): Promise<Loaded<RegistrationCeremony>> {
  return load(() => apiRequest("/auth/invitations/begin", { method: "POST", body: { token } }), {
    400: INVALID_INVITATION,
    404: INVALID_INVITATION,
  });
}

export async function finishInvitation(
  token: string,
  challengeId: string,
  credential: RegistrationResponseJSON,
  name: string,
): Promise<ActionResult> {
  const session = await load(
    () =>
      startSession("/auth/invitations/finish", {
        token,
        challenge_id: challengeId,
        credential,
        name,
      }),
    { 400: REJECTED, 404: INVALID_INVITATION },
  );
  return session.ok ? redirectHome(session.data) : session;
}

export async function beginReauthentication(): Promise<Loaded<LoginCeremony>> {
  return load(() => authenticatedRequest("/auth/reauthentication/begin", { method: "POST" }));
}

/** Replaces the session with a recent one, without leaving the page. */
export async function finishReauthentication(
  challengeId: string,
  credential: AuthenticationResponseJSON,
): Promise<ActionResult> {
  return load(() => startSession("/auth/login/finish", { challenge_id: challengeId, credential }), {
    401: REJECTED,
  }).then((result) => (result.ok ? { ok: true } : result));
}

export async function beginAddPasskey(): Promise<Loaded<RegistrationCeremony>> {
  return load(() => authenticatedRequest("/users/me/passkeys/begin", { method: "POST" }), {
    400: "Has llegado al máximo de dispositivos. Quita alguno antes de añadir otro.",
  });
}

export async function finishAddPasskey(
  challengeId: string,
  credential: RegistrationResponseJSON,
  name: string,
): Promise<ActionResult> {
  return changePasskeys(
    () =>
      authenticatedRequest("/users/me/passkeys/finish", {
        method: "POST",
        body: { challenge_id: challengeId, credential, name },
      }),
    { 400: REJECTED, 409: "Este dispositivo ya está añadido." },
  );
}

export async function deletePasskey(id: EntityId): Promise<ActionResult> {
  const passkeyId = z.uuid().parse(id);
  return changePasskeys(() =>
    authenticatedRequest(`/users/me/passkeys/${passkeyId}`, { method: "DELETE" }),
  );
}

export async function createInvitation(userId: string): Promise<Loaded<Invitation>> {
  const id = z.uuid().parse(userId);
  return load(() => authenticatedRequest(`/admin/users/${id}/invitation`, { method: "POST" }), {
    400: "El rol de este usuario ya no da acceso. Asígnale otro antes de invitarlo.",
  });
}
