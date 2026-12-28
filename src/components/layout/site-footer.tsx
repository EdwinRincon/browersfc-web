import { cacheLife } from "next/cache";
import Link from "next/link";

import { CLUB } from "@/config/club";

const SOCIAL_LINKS = [CLUB.twitter, CLUB.instagram];

export function SiteFooter() {
  return (
    <footer className="bg-brand-deep text-white [&_a]:transition-colors [&_a]:hover:text-brand-lavender [&_h2]:mb-3 [&_h2]:font-semibold">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6 lg:px-8">
        <section>
          <h2>Sobre {CLUB.name}</h2>
          <p className="text-sm leading-relaxed text-white/80">
            Somos un equipo de fútbol apasionado por el juego y comprometido con la excelencia
            deportiva.
          </p>
        </section>
        <nav aria-label="Enlaces rápidos">
          <h2>Enlaces rápidos</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/">Inicio</Link>
            </li>
            <li>
              <Link href="/team">Equipo</Link>
            </li>
            <li>
              <Link href="/#noticias">Noticias</Link>
            </li>
            <li>
              <Link href="/login">Acceso del equipo</Link>
            </li>
          </ul>
        </nav>
        <address className="not-italic">
          <h2>Contacto</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <a href={`mailto:${CLUB.email}`}>{CLUB.email}</a>
            </li>
            {SOCIAL_LINKS.map(({ handle, url }) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noreferrer">
                  {handle}
                </a>
              </li>
            ))}
          </ul>
        </address>
      </div>
      <Copyright />
    </footer>
  );
}

async function Copyright() {
  "use cache";
  cacheLife("days");

  return (
    <p className="border-t border-white/15 py-4 text-center text-xs text-white/70">
      © {new Date().getFullYear()} {CLUB.name}
    </p>
  );
}
