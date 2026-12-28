import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { CLUB } from "@/config/club";

import { Container } from "./container";
import { MainNav, NavList } from "./main-nav";
import { SessionMenu } from "./session-menu";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 bg-brand-deep text-white">
      <Container className="flex min-h-18 flex-wrap items-center gap-x-8 pt-2 sm:py-2">
        <Link href="/" className="flex items-center gap-3 display text-3xl">
          <Image src="/images/browers-brand.png" alt="" width={52} height={52} loading="eager" />
          {CLUB.name}
        </Link>
        <div className="order-last basis-full sm:order-none sm:basis-auto">
          <Suspense fallback={<NavList />}>
            <MainNav />
          </Suspense>
        </div>
        <div className="ml-auto">
          <Suspense>
            <SessionMenu />
          </Suspense>
        </div>
      </Container>
    </header>
  );
}
