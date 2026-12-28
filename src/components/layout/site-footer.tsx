import { cacheLife } from "next/cache";
import Image from "next/image";
import Link from "next/link";

import { CLUB } from "@/config/club";

import { Container } from "./container";

export function SiteFooter() {
  return (
    <footer className="bg-foreground py-10 text-white">
      <Container className="flex flex-wrap items-center gap-x-10 gap-y-6">
        <Image
          src="/images/browers-brand.png"
          alt=""
          width={88}
          height={88}
          className="bg-white p-2"
        />
        <div className="grow">
          <p className="display text-3xl">{CLUB.name}</p>
          <p className="text-white/75">{CLUB.description}</p>
        </div>
        <ul className="flex flex-wrap gap-x-6 [&_a]:inline-block [&_a]:py-3 [&_a]:underline-offset-4 [&_a]:hover:underline">
          <li>
            <a href={CLUB.instagram} target="_blank" rel="noreferrer">
              Instagram
            </a>
          </li>
          <li>
            <a href={CLUB.twitter} target="_blank" rel="noreferrer">
              Twitter
            </a>
          </li>
          <li>
            <a href={`mailto:${CLUB.email}`}>Contacto</a>
          </li>
          <li>
            <Link href="/login">Acceso del equipo</Link>
          </li>
        </ul>
        <Copyright />
      </Container>
    </footer>
  );
}

async function Copyright() {
  "use cache";
  cacheLife("publicData");

  return (
    <p className="basis-full text-sm text-white/75">
      © {new Date().getFullYear()} {CLUB.name}
    </p>
  );
}
