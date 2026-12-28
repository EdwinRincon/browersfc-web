"use client";

import { BellIcon, BellOffIcon } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { subscribe, unsubscribe } from "./actions";
import {
  createSubscription,
  getAlertsState,
  removeSubscription,
  type AlertsState,
} from "./browser";

const EXPLANATIONS: Record<AlertsState, string> = {
  on: "Te avisamos del inicio, los goles y el final de cada partido.",
  off: "Recibe el inicio, los goles y el final de cada partido, aunque tengas la web cerrada. Sin registrarte.",
  blocked: "Has bloqueado los avisos de esta web. Permítelos en los ajustes de tu navegador.",
  "needs-install":
    "En el iPhone y el iPad, añade antes la web a la pantalla de inicio (Compartir → Añadir a pantalla de inicio), ábrela desde ahí y vuelve a esta página.",
  unsupported: "Este navegador no permite avisos.",
};

/** Turns the notifications of the matches on and off in this browser. */
export function AlertsButton({ publicKey }: { publicKey: string }) {
  const [state, setState] = useState<AlertsState>();
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    let isCurrent = true;
    getAlertsState(publicKey)
      .catch((): AlertsState => "unsupported")
      .then((current) => isCurrent && setState(current));
    return () => {
      isCurrent = false;
    };
  }, [publicKey]);

  const change = (update: () => Promise<void>) =>
    startTransition(async () => {
      try {
        await update();
      } catch {
        // For example, a browser with its push service turned off
        toast.error("No se han podido cambiar los avisos en este navegador.");
      }
      setState(await getAlertsState(publicKey));
    });

  const turnOn = () =>
    change(async () => {
      const subscription = await createSubscription(publicKey);
      if (!subscription) return;

      const result = await subscribe(subscription.toJSON());
      if (result.ok) return;
      await subscription.unsubscribe();
      toast.error(result.message);
    });

  const turnOff = () =>
    change(async () => {
      const endpoint = await removeSubscription();
      // The API also forgets it when the next notification fails
      if (endpoint) await unsubscribe(endpoint);
    });

  if (!state) return null;

  return (
    <section aria-label="Avisos" className="flex flex-col items-start gap-4 bg-secondary p-6">
      <p className="max-w-[60ch]">{EXPLANATIONS[state]}</p>
      {state === "off" && (
        <Button className="h-12 px-5 text-base" disabled={isPending} onClick={turnOn}>
          {isPending ? <Spinner /> : <BellIcon />}
          Activar avisos
        </Button>
      )}
      {state === "on" && (
        <Button
          variant="outline"
          className="h-12 px-5 text-base"
          disabled={isPending}
          onClick={turnOff}
        >
          {isPending ? <Spinner /> : <BellOffIcon />}
          Desactivar avisos
        </Button>
      )}
    </section>
  );
}
