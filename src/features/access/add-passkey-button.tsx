"use client";

import { PlusIcon } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { beginAddPasskey, finishAddPasskey } from "./actions";
import { createPasskey } from "./passkey";
import { useRecentLogin } from "./use-recent-login";

export function AddPasskeyButton() {
  const [isPending, startTransition] = useTransition();
  const { run, confirmation } = useRecentLogin();

  const add = () =>
    startTransition(async () => {
      const result = await run(() => createPasskey(beginAddPasskey, finishAddPasskey));
      if (result.ok) toast.success("Dispositivo añadido");
      else toast.error(result.message);
    });

  return (
    <>
      <Button disabled={isPending} onClick={add}>
        {isPending ? <Spinner /> : <PlusIcon data-icon="inline-start" />}
        Añadir este dispositivo
      </Button>
      {confirmation}
    </>
  );
}
