"use server";

import { z } from "zod";

import type { ActionResult, Loaded } from "@/features/admin/action-result";
import { runRequest } from "@/features/admin/mutations";
import { authenticatedRequest } from "@/lib/auth/session";

const idSchema = z.int().positive();
const cameraSchema = z.object({
  name: z.string().trim().min(1).max(30),
  offer: z.string().min(1).max(20_000),
  video_track: z.string().min(1).max(16),
  audio_track: z.string().max(16),
});

export type OpenedCamera = { id: number; answer: string };

/** Opens a camera of the current user, and closes the one they had in the match. */
export async function openCamera(
  matchId: number,
  camera: z.infer<typeof cameraSchema>,
): Promise<Loaded<OpenedCamera>> {
  const id = idSchema.parse(matchId);
  const body = cameraSchema.parse(camera);
  return runRequest(
    () => authenticatedRequest<OpenedCamera>(`/matches/${id}/cameras`, { method: "POST", body }),
    "No se ha podido abrir la cámara.",
  );
}

export async function closeCamera(cameraId: number): Promise<ActionResult> {
  const id = idSchema.parse(cameraId);
  const result = await runRequest(
    () => authenticatedRequest<void>(`/cameras/${id}`, { method: "DELETE" }),
    "No se ha podido cerrar la cámara.",
  );
  return result.ok ? { ok: true } : result;
}
