import { browserRequest } from "@/lib/api/browser";
import { isApiError } from "@/lib/api/error";

const REASON_MESSAGES: Record<string, string> = {
  chat_closed: "El chat está cerrado por ahora.",
  chat_muted: "Un administrador ha silenciado tu conexión en este partido.",
  chat_too_fast: "Vas muy rápido. Espera un poco y vuelve a enviarlo.",
  nickname_reserved: "Ese apodo está reservado para el club. Elige otro.",
  match_not_on_air: "El chat de este partido ya ha terminado.",
};
const TOO_MANY_REQUESTS = 429;

/** Sends a message, and returns what went wrong. */
export async function postMessage(
  matchId: number,
  message: { nickname: string; text: string },
): Promise<string | undefined> {
  try {
    await browserRequest(`/matches/${matchId}/chat`, { method: "POST", body: message });
    return undefined;
  } catch (error) {
    if (isApiError(error, 400)) return "Escribe un apodo de hasta 20 caracteres y un mensaje.";
    if (isApiError(error, TOO_MANY_REQUESTS)) return REASON_MESSAGES.chat_too_fast;
    return (
      (isApiError(error) && REASON_MESSAGES[error.body.reason ?? ""]) ||
      "No se ha podido enviar. Comprueba tu conexión."
    );
  }
}
