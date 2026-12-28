"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

import { NAV_LINKS } from "./nav-links";

export function MainNav() {
  return <NavList pathname={usePathname()} />;
}

/** Without a path, it is the version shown until the current page is known. */
export function NavList({ pathname }: { pathname?: string }) {
  return (
    <nav aria-label="Principal" className="flex gap-4 sm:gap-6">
      {NAV_LINKS.map(({ href, label }) => {
        const isActive = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "border-b-3 border-transparent py-2.5 font-semibold transition-colors hover:border-white/50",
              isActive && "border-white",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
