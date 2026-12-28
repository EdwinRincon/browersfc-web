import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isApiError } from "@/lib/api/error";
import { loginErrorMessage } from "@/lib/auth/login-errors";
import { getCurrentUser, isAdmin } from "@/lib/auth/session";
import type { User } from "@/types/api";

export const metadata: Metadata = { title: "Iniciar sesión" };

type Props = PageProps<"/login">;

export default function LoginPage({ searchParams }: Props) {
  return (
    <Card className="mx-auto my-8 max-w-md">
      <CardHeader className="justify-items-center text-center">
        <Image
          src="/images/club-shirt.jpg"
          alt=""
          width={112}
          height={112}
          className="mb-4 rounded-xl shadow-lg"
        />
        <CardTitle>
          <h1 className="text-xl">Iniciar sesión</h1>
        </CardTitle>
        <CardDescription>Accede con tu cuenta de Google.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Suspense>
          <LoginStatus searchParams={searchParams} />
        </Suspense>
        {/* A route handler that redirects to Google, so it needs a full page load */}
        <a
          href="/api/users/auth/google"
          className={buttonVariants({ size: "lg", className: "w-full" })}
        >
          Continuar con Google
        </a>
      </CardContent>
    </Card>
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
  if (user) redirect(isAdmin(user) ? "/admin" : "/");

  return (
    message && (
      <Alert variant="destructive">
        <AlertDescription>{message}</AlertDescription>
      </Alert>
    )
  );
}
