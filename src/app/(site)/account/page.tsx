import { KeyRoundIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { PageContainer } from "@/components/layout/container";
import { PageTitle } from "@/components/layout/section";
import { Skeleton } from "@/components/ui/skeleton";
import { deletePasskey } from "@/features/access/actions";
import { AddPasskeyButton } from "@/features/access/add-passkey-button";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { authenticatedRequest } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/dates";
import type { Passkey } from "@/types/api";

export const metadata: Metadata = { title: "Mi acceso", robots: { index: false } };

export default function AccountPage() {
  return (
    <PageContainer className="max-w-3xl space-y-6">
      <header className="space-y-2">
        <PageTitle>Mi acceso</PageTitle>
        <p className="text-muted-foreground">
          Estos son los dispositivos con los que entras. Añade un segundo para no quedarte sin
          acceso si pierdes el primero.
        </p>
      </header>
      <Suspense fallback={<Skeleton className="h-40 rounded-xl" />}>
        <Passkeys />
      </Suspense>
    </PageContainer>
  );
}

async function Passkeys() {
  const passkeys = await authenticatedRequest<Passkey[]>("/users/me/passkeys");

  return (
    <>
      <ul className="divide-y rounded-xl border">
        {passkeys.map((passkey) => (
          <li key={passkey.id} className="flex items-center gap-4 p-4">
            <KeyRoundIcon aria-hidden className="size-5 shrink-0 text-primary" />
            <div className="min-w-0 grow">
              <p className="truncate font-medium">{passkey.name}</p>
              <p className="text-sm text-muted-foreground">
                Añadido el {formatDateTime(passkey.created_at)}
                {passkey.last_used_at && ` · Último uso: ${formatDateTime(passkey.last_used_at)}`}
              </p>
            </div>
            {passkeys.length > 1 && (
              <DeleteDialog
                id={passkey.id}
                label={`el dispositivo ${passkey.name}`}
                action={deletePasskey}
              />
            )}
          </li>
        ))}
      </ul>
      <AddPasskeyButton />
    </>
  );
}
