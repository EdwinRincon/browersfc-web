import "server-only";

import { refresh, revalidateTag } from "next/cache";
import { z } from "zod";

import { isApiError, type ApiError } from "@/lib/api/error";
import { PUBLIC_DATA_TAG } from "@/lib/api/public";

import type { ActionFailure, ActionResult, EntityId, Loaded } from "./action-result";
import type { AdminResource } from "./resource";

const CONFLICT = 409;

const entityIdSchema = z.union([z.int().positive(), z.uuid()]);

const ERROR_MESSAGES: Record<number, string> = {
  400: "La API ha rechazado los datos. Revisa el formulario.",
  403: "No tienes permiso para realizar esta acción.",
  404: "El registro ya no existe.",
  409: "Ya existe un registro con esos datos.",
  429: "Demasiados intentos. Espera un minuto y vuelve a probar.",
  503: "No se puede conectar con el servidor. Inténtalo más tarde.",
};

const REASON_MESSAGES: Record<string, string> = {
  last_admin: "Tiene que quedar al menos un administrador con acceso.",
  last_passkey: "No puedes quitar tu único dispositivo.",
  record_in_use: "No se puede eliminar porque otros registros lo usan.",
  current_season: "La temporada actual no se puede eliminar. Elige otra como actual antes.",
  match_has_players:
    "Quita la alineación antes de cambiar la temporada o de poner un partido sin nuestro equipo.",
  too_many_starters: "Hay demasiados titulares.",
  player_not_in_squad: "Hay un jugador que ya no está en la plantilla. Recarga la página.",
  not_club_match: "Solo los partidos de nuestro equipo tienen alineación y directo.",
  match_not_pending: "El partido ya ha empezado, ha terminado o está cancelado.",
  match_not_in_play: "El partido no está en juego.",
  match_changed:
    "Alguien ha cambiado el partido mientras tanto. Vuelve a abrirlo y repite el cambio.",
  score_changed: "El marcador ya ha cambiado. Compruébalo antes de volver a anotar.",
  player_not_in_match: "Ese jugador no está en la alineación.",
  match_not_on_air:
    "Las cámaras y el chat se abren 30 minutos antes del partido y se cierran al terminar.",
  cameras_disabled: "Las cámaras todavía no están configuradas en el servidor.",
  video_unavailable: "El servicio de vídeo no responde. Prueba otra vez en un minuto.",
  too_many_cameras: "Ya hay 3 cámaras emitiendo. Espera a que se cierre una.",
  too_many_subscriptions: "No caben más avisos por ahora.",
  mvp_not_in_match: "El MVP tiene que haber estado en el partido.",
};

function toFailure(error: ApiError, fallback: string): ActionFailure {
  const { reason, validation } = error.body;
  return {
    ok: false,
    message: REASON_MESSAGES[reason ?? ""] ?? ERROR_MESSAGES[error.status] ?? fallback,
    status: error.status,
    fieldErrors: validation,
    needsRecentLogin: reason === "recent_login_required",
  };
}

/** Runs a request, turning API errors into a result the UI can show. */
export async function runRequest<T>(
  request: () => Promise<T>,
  fallbackMessage: string,
): Promise<Loaded<T>> {
  try {
    return { ok: true, data: await request() };
  } catch (error) {
    if (!isApiError(error)) throw error;
    return toFailure(error, fallbackMessage);
  }
}

/**
 * Runs a write of league data and renews the public pages. Never use it in an action that
 * visitors can call: they could keep the shared cache empty.
 */
export async function runMutation(
  mutate: () => Promise<void>,
  fallbackMessage = "No se han podido guardar los cambios.",
): Promise<ActionResult> {
  const result = await runRequest(mutate, fallbackMessage);
  if (!result.ok) {
    // The page shows data that is no longer the current one
    if (result.status === CONFLICT) refresh();
    return result;
  }

  // Keeps the last version of each page until the new one is ready. Without it, a visitor
  // would get an error if the API had gone to sleep since the change
  revalidateTag(PUBLIC_DATA_TAG, "max");
  refresh();
  return { ok: true };
}

/** Validates untrusted form input and, when it is correct, writes it. */
async function submitForm<TPayload>(
  schema: z.ZodType<TPayload>,
  input: unknown,
  write: (payload: TPayload) => Promise<void>,
): Promise<ActionResult> {
  const parsed = schema.safeParse(input);
  if (parsed.success) return runMutation(() => write(parsed.data));

  const fieldErrors = Object.fromEntries(
    parsed.error.issues.map((issue) => [issue.path.join("."), issue.message]),
  );
  return { ok: false, message: "Revisa los campos marcados.", fieldErrors };
}

/** Creates the entity, or updates it when there is an ID. */
export async function saveEntity<TPayload>(
  resource: AdminResource<unknown, TPayload>,
  schema: z.ZodType<TPayload>,
  id: EntityId | null,
  input: unknown,
  /** For entities with fields that cannot change after their creation. */
  updateSchema: z.ZodType<Partial<TPayload>> = schema,
): Promise<ActionResult> {
  if (id === null) return submitForm(schema, input, resource.create);

  const entityId = entityIdSchema.parse(id);
  return submitForm(updateSchema, input, (payload) => resource.update(entityId, payload));
}

export async function deleteEntity(
  resource: Pick<AdminResource<unknown, never>, "remove">,
  id: EntityId,
): Promise<ActionResult> {
  const entityId = entityIdSchema.parse(id);
  return runMutation(
    () => resource.remove(entityId),
    "No se ha podido eliminar. Puede que otros registros dependan de este.",
  );
}
