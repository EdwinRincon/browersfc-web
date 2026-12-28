"use client";

import { Trash2Icon } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useRecentLogin } from "@/features/access/use-recent-login";

import type { ActionResult, EntityId } from "../action-result";

interface DeleteDialogProps {
  id: EntityId;
  /** What will be deleted, for example "la temporada 2025/26". */
  label: string;
  /** Server Action that deletes the entity. */
  action: (id: EntityId) => Promise<ActionResult>;
}

export function DeleteDialog({ id, label, action }: DeleteDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const { run, confirmation } = useRecentLogin();

  const confirm = () =>
    startTransition(async () => {
      const result = await run(() => action(id));
      if (result.ok) {
        toast.success("Registro eliminado");
      } else {
        toast.error(result.message);
      }
      setOpen(false);
    });

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive"
            aria-label={`Eliminar ${label}`}
          />
        }
      >
        <Trash2Icon />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar {label}?</AlertDialogTitle>
          <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={isPending} onClick={confirm}>
            {isPending && <Spinner />}
            Eliminar
          </AlertDialogAction>
        </AlertDialogFooter>
        {confirmation}
      </AlertDialogContent>
    </AlertDialog>
  );
}
