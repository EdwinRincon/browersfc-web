import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export function NotFoundNotice() {
  return (
    <div className="py-20 text-center">
      <p className="font-semibold text-primary">404</p>
      <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">Página no encontrada</h1>
      <p className="mt-6 mb-10 text-muted-foreground">
        Lo sentimos, no hemos podido encontrar la página que estás buscando.
      </p>
      <Link href="/" className={buttonVariants()}>
        Volver a inicio
      </Link>
    </div>
  );
}
