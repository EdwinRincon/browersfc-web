const LOGIN_ERRORS = {
  oauth_failed: "No se ha podido iniciar sesión con Google. Inténtalo de nuevo.",
  not_allowed: "Tu dirección de correo no tiene permiso para acceder.",
  unavailable: "El servidor no responde. Inténtalo de nuevo en unos minutos.",
  session_expired: "Tu sesión ha caducado. Vuelve a iniciar sesión.",
} as const;

export type LoginError = keyof typeof LOGIN_ERRORS;

/** Message for the `error` search param of the login page. Unknown values show nothing. */
export function loginErrorMessage(value: unknown): string | null {
  return typeof value === "string" && Object.hasOwn(LOGIN_ERRORS, value)
    ? LOGIN_ERRORS[value as LoginError]
    : null;
}
