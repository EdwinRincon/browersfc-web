"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

import { NAV_LINKS } from "./nav-links";

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Principal" className="hidden gap-1 sm:flex">
      {NAV_LINKS.map(({ href, label }) => {
        const isActive = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-white/10",
              isActive && "bg-white/15",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
