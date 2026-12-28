"use server";

import { z } from "zod";

import type { ActionResult } from "@/features/admin/action-result";
import { runRequest } from "@/features/admin/mutations";
import { apiRequest } from "@/lib/api/client";

// Any visitor can call these actions. The API checks the subscription and limits the requests
const SUBSCRIPTIONS = "/notifications/subscriptions";
const endpointSchema = z.url().max(1000);
const subscriptionSchema = z.object({
  endpoint: endpointSchema,
  keys: z.object({ p256dh: z.string().max(90), auth: z.string().max(30) }),
});

export async function subscribe(subscription: PushSubscriptionJSON): Promise<ActionResult> {
  const body = subscriptionSchema.parse(subscription);
  return runRequest(
    () => apiRequest(SUBSCRIPTIONS, { method: "POST", body }),
    "No se han podido activar los avisos. Inténtalo más tarde.",
  );
}

export async function unsubscribe(endpoint: string): Promise<ActionResult> {
  const body = { endpoint: endpointSchema.parse(endpoint) };
  return runRequest(
    () => apiRequest(SUBSCRIPTIONS, { method: "DELETE", body }),
    "No se han podido desactivar los avisos. Inténtalo más tarde.",
  );
}
