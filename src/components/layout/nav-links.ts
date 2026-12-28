import type { Route } from "next";

interface NavLink {
  href: Route;
  label: string;
}

export const NAV_LINKS: readonly NavLink[] = [
  { href: "/", label: "Inicio" },
  { href: "/team", label: "Equipo" },
];
