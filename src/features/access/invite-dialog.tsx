"use client";

import { CopyIcon, SendIcon, Share2Icon } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";

import { createInvitation } from "./actions";
import { useRecentLogin } from "./use-recent-login";

interface InviteDialogProps {
  userId: string;
  name: string;
  hasAccess: boolean;
}

/** Creates the link with which a user gets access, or recovers it after losing their device. */
export function InviteDialog({ userId, name, hasAccess }: InviteDialogProps) {
  const [url, setUrl] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const { run, confirmation } = useRecentLogin();

  const create = () =>
    startTransition(async () => {
      const result = await run(() => createInvitation(userId));
      if (result.ok) setUrl(result.data.url);
      else toast.error(result.message);
    });

  return (
    <Dialog onOpenChange={(open) => open && setUrl(undefined)}>
      <DialogTrigger
        render={<Button variant="ghost" size="icon" aria-label={`Invitar a ${name}`} />}
      >
        <SendIcon />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invitar a {name}</DialogTitle>
          <DialogDescription>
            {hasAccess
              ? "Ya tiene acceso. Crea otro enlace solo si ha perdido su dispositivo: al usarlo, sus passkeys actuales dejarán de funcionar."
              : "Con el enlace creará su passkey y entrará, sin contraseñas."}
          </DialogDescription>
        </DialogHeader>
        {url ? (
          <InvitationLink url={url} name={name} />
        ) : (
          <DialogFooter>
            <Button disabled={isPending} onClick={create}>
              {isPending && <Spinner />}
              Crear enlace
            </Button>
          </DialogFooter>
        )}
        {confirmation}
      </DialogContent>
    </Dialog>
  );
}

function InvitationLink({ url, name }: { url: string; name: string }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Enlace copiado");
    } catch {
      toast.error("No se ha podido copiar. Selecciona el enlace y cópialo.");
    }
  };
  // Closing the share sheet rejects the promise, which is not an error
  const share = () => navigator.share({ title: "Acceso a Browers FC", url }).catch(() => {});

  return (
    <div className="space-y-3">
      <Input
        readOnly
        value={url}
        aria-label="Enlace de invitación"
        onFocus={(event) => event.target.select()}
      />
      <p className="text-sm text-muted-foreground">
        Funciona una sola vez y caduca en 24 horas. Envíaselo solo a {name}: quien lo abra tendrá su
        acceso. No se volverá a mostrar.
      </p>
      <DialogFooter>
        {"share" in navigator && (
          <Button variant="outline" onClick={share}>
            <Share2Icon data-icon="inline-start" />
            Compartir
          </Button>
        )}
        <Button onClick={copy}>
          <CopyIcon data-icon="inline-start" />
          Copiar enlace
        </Button>
      </DialogFooter>
    </div>
  );
}
