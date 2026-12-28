import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { CLUB } from "@/config/club";

import { MainNav } from "./main-nav";
import { MobileNav } from "./mobile-nav";
import { UserMenu } from "./user-menu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-brand-deep text-white shadow-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:gap-6 sm:px-6 lg:px-8">
        <MobileNav />
        <Link href="/" className="flex items-center gap-2 text-lg font-bold">
          <Image src="/images/browers-brand.png" alt="" width={40} height={40} loading="eager" />
          {CLUB.name}
        </Link>
        <Suspense>
          <MainNav />
        </Suspense>
        <div className="ml-auto">
          <Suspense fallback={<Skeleton className="size-8 rounded-full bg-white/20" />}>
            <UserMenu />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
