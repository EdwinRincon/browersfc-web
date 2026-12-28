import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";

/** Centres content with the margins that every public page shares. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-8", className)} {...props} />;
}

/** Content of a page without full-width bands. */
export function PageContainer({ className, ...props }: ComponentProps<"div">) {
  return <Container className={cn("py-10 sm:py-14", className)} {...props} />;
}
