import type { Route } from "next";

interface NavLink {
  href: Route;
  label: string;
}

export const NAV_LINKS: readonly NavLink[] = [
  { href: "/matches", label: "Partidos" },
  { href: "/team", label: "Plantilla" },
  { href: "/articles", label: "Noticias" },
];
