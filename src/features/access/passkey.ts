import {
  browserSupportsWebAuthn,
  startAuthentication,
  startRegistration,
  WebAuthnError,
  type AuthenticationResponseJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/browser";

import type { ActionResult } from "@/features/admin/action-result";

import type { Loaded, LoginCeremony, RegistrationCeremony } from "./actions";

const UNSUPPORTED =
  "Este navegador no admite passkeys. Abre la página en Chrome, Safari, Edge o Firefox.";

/** Asks the user to choose a passkey and to unlock it, and sends the answer. */
export async function signWithPasskey(
  begin: () => Promise<Loaded<LoginCeremony>>,
  finish: (challengeId: string, credential: AuthenticationResponseJSON) => Promise<ActionResult>,
): Promise<ActionResult> {
  return runCeremony(begin, (optionsJSON) => startAuthentication({ optionsJSON }), finish);
}

/** Asks the user to create a passkey on this device, and sends it. */
export async function createPasskey(
  begin: () => Promise<Loaded<RegistrationCeremony>>,
  finish: (
    challengeId: string,
    credential: RegistrationResponseJSON,
    deviceName: string,
  ) => Promise<ActionResult>,
): Promise<ActionResult> {
  return runCeremony(
    begin,
    (optionsJSON) => startRegistration({ optionsJSON }),
    (challengeId, credential) => finish(challengeId, credential, deviceName(navigator.userAgent)),
  );
}

async function runCeremony<TOptions, TCredential>(
  begin: () => Promise<Loaded<{ challenge_id: string; options: TOptions }>>,
  askDevice: (options: TOptions) => Promise<TCredential>,
  finish: (challengeId: string, credential: TCredential) => Promise<ActionResult>,
): Promise<ActionResult> {
  if (!browserSupportsWebAuthn()) return { ok: false, message: UNSUPPORTED };

  const ceremony = await begin();
  if (!ceremony.ok) return ceremony;

  let credential: TCredential;
  try {
    credential = await askDevice(ceremony.data.options);
  } catch (error) {
    return { ok: false, message: deviceErrorMessage(error) };
  }
  return finish(ceremony.data.challenge_id, credential);
}

function deviceErrorMessage(error: unknown): string {
  if (error instanceof WebAuthnError) {
    if (error.code === "ERROR_AUTHENTICATOR_PREVIOUSLY_REGISTERED") {
      return "Este dispositivo ya está añadido.";
    }
    // Browsers do not tell a cancellation from other failures, on purpose. One of them: Chromium
    // rejects the passkeys that some iPhones create after scanning its QR code
    if (error.cause instanceof Error && error.cause.name === "NotAllowedError") {
      return "El navegador no ha completado la operación. Inténtalo de nuevo. Si ya la habías confirmado en el móvil, prueba con otro navegador o abre esta página en el propio móvil.";
    }
  }
  console.error("The passkey operation failed", error);
  return "Tu dispositivo no ha podido completar la operación. Inténtalo de nuevo.";
}

const DEVICES: readonly (readonly [RegExp, string])[] = [
  [/iPhone/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/Windows/, "Windows"],
  [/Macintosh/, "Mac"],
  [/Linux|CrOS/, "Linux"],
];

/** Name that lets users tell their passkeys apart. */
export function deviceName(userAgent: string): string {
  return DEVICES.find(([pattern]) => pattern.test(userAgent))?.[1] ?? "Otro dispositivo";
}
