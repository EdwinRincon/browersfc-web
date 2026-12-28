"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import type { ActionResult } from "@/features/admin/action-result";

import { beginReauthentication, finishReauthentication } from "./actions";
import { signWithPasskey } from "./passkey";

type Failure = Extract<ActionResult, { ok: false }>;

interface RecentLogin {
  /** Runs an action. If it needs a recent login, asks for the passkey and runs it again. */
  run: <T extends { ok: true }>(action: () => Promise<T | Failure>) => Promise<T | Failure>;
  /** Must be rendered inside the dialog that uses it, if any, so that both can be open. */
  confirmation: ReactNode;
}

export function useRecentLogin(): RecentLogin {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const answer = useRef<(confirmed: boolean) => void>(undefined);

  const close = (confirmed: boolean) => {
    setOpen(false);
    answer.current?.(confirmed);
    answer.current = undefined;
  };

  const confirm = () =>
    startTransition(async () => {
      const result = await signWithPasskey(beginReauthentication, finishReauthentication);
      if (result.ok) close(true);
      else toast.error(result.message);
    });

  const run: RecentLogin["run"] = async (action) => {
    const result = await action();
    if (result.ok || !result.needsRecentLogin) return result;

    const confirmed = await new Promise<boolean>((resolve) => {
      answer.current = resolve;
      setOpen(true);
    });
    return confirmed ? action() : { ok: false, message: "No se ha hecho ningún cambio." };
  };

  const confirmation = (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && close(false)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirma que eres tú</AlertDialogTitle>
          <AlertDialogDescription>
            Los cambios en las cuentas necesitan que uses tu passkey. No se te volverá a pedir
            durante 5 minutos.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <Button disabled={isPending} onClick={confirm}>
            {isPending && <Spinner />}
            Usar passkey
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return { run, confirmation };
}
