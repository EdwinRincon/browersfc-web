import "server-only";

import { getPublic } from "@/lib/api/public";

/** Key that browsers need to subscribe, or `null` when the API sends no notifications. */
export async function getNotificationKey(): Promise<string | null> {
  const data = await getPublic<{ public_key: string }>("/notifications/key");
  return data?.public_key ?? null;
}
