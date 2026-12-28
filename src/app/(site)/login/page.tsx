import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { AccessCard } from "@/features/access/access-card";
import { LoginButton } from "@/features/access/login-button";
import { isApiError } from "@/lib/api/error";
import { loginErrorMessage } from "@/lib/auth/login-errors";
import { getCurrentUser, homePath } from "@/lib/auth/session";
import type { User } from "@/types/api";

export const metadata: Metadata = { title: "Acceso del equipo" };

type Props = PageProps<"/login">;

export default function LoginPage({ searchParams }: Props) {
  return (
    <AccessCard
      title="Acceso del equipo"
      description="Entra con la huella, la cara o el PIN de tu dispositivo."
    >
      <Suspense>
        <LoginStatus searchParams={searchParams} />
      </Suspense>
      <LoginButton />
      <p className="text-center text-sm text-muted-foreground">
        ¿Es tu primera vez o has cambiado de dispositivo? Pide una invitación a un administrador.
      </p>
    </AccessCard>
  );
}

/** Sends signed-in users to their start page and explains to the others why login failed. */
async function LoginStatus({ searchParams }: Pick<Props, "searchParams">) {
  const { error } = await searchParams;

  let user: User | null = null;
  let message = loginErrorMessage(error);
  try {
    user = await getCurrentUser();
  } catch (cause) {
    if (!isApiError(cause)) throw cause;
    message = loginErrorMessage("unavailable");
  }
  if (user) redirect(homePath(user));

  return (
    message && (
      <Alert variant="destructive">
        <AlertDescription>{message}</AlertDescription>
      </Alert>
    )
  );
}
