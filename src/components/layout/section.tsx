import type { Route } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Container } from "./container";

interface SectionProps {
  title: string;
  /** Page with the rest of the content. */
  more?: { href: Route; label: string };
  tinted?: boolean;
  children: ReactNode;
}

/** Full-width band of a public page. */
export function Section({ title, more, tinted, children }: SectionProps) {
  return (
    <section className={cn("py-12 sm:py-20", tinted && "bg-secondary")}>
      <Container className="space-y-7">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <SectionTitle>{title}</SectionTitle>
          {more && (
            <Link
              href={more.href}
              className="py-2 font-bold text-brand underline-offset-4 hover:underline"
            >
              {more.label}
            </Link>
          )}
        </div>
        {children}
      </Container>
    </section>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="display text-4xl text-primary sm:text-5xl">{children}</h2>;
}

export function PageTitle({ children }: { children: ReactNode }) {
  return <h1 className="display text-5xl text-primary sm:text-7xl">{children}</h1>;
}
