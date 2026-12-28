"use client";

import { useSyncExternalStore } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";

import { beginInvitation, finishInvitation } from "./actions";
import { createPasskey } from "./passkey";
import { PasskeyButton } from "./passkey-button";

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

/** The token travels in the fragment of the link, which browsers never send to the server. */
function useInvitationToken(): string | null {
  return useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1),
    () => null,
  );
}

export function InvitationButton() {
  const token = useInvitationToken();

  if (token === "") {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          El enlace está incompleto. Ábrelo tal y como lo has recibido.
        </AlertDescription>
      </Alert>
    );
  }
  return (
    <PasskeyButton
      label="Crear mi acceso"
      run={() =>
        createPasskey(
          () => beginInvitation(token ?? ""),
          (challengeId, credential, name) =>
            finishInvitation(token ?? "", challengeId, credential, name),
        )
      }
    />
  );
}
