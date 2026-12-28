import "server-only";

import { updateTag } from "next/cache";
import { z } from "zod";

import { isApiError, type ApiError } from "@/lib/api/error";
import { PUBLIC_DATA_TAG } from "@/lib/api/public";

import type { ActionResult, EntityId } from "./action-result";
import type { AdminResource } from "./resource";

const entityIdSchema = z.union([z.int().positive(), z.uuid()]);

const ERROR_MESSAGES: Record<number, string> = {
  400: "La API ha rechazado los datos. Revisa el formulario.",
  403: "No tienes permiso para realizar esta acción.",
  404: "El registro ya no existe.",
  409: "Ya existe un registro con esos datos.",
  503: "No se puede conectar con el servidor. Inténtalo más tarde.",
};

function toFailure(error: ApiError, fallback: string): ActionResult {
  return {
    ok: false,
    message: ERROR_MESSAGES[error.status] ?? fallback,
    fieldErrors: error.body.validation,
  };
}

/** Runs a write and refreshes the page, turning API errors into a result the UI can show. */
export async function runMutation(
  mutate: () => Promise<void>,
  fallbackMessage = "No se han podido guardar los cambios.",
): Promise<ActionResult> {
  try {
    await mutate();
  } catch (error) {
    if (!isApiError(error)) throw error;
    return toFailure(error, fallbackMessage);
  }
  updateTag(PUBLIC_DATA_TAG);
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
