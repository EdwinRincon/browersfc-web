import type { MatchStatus, PlayerFoot, PlayerPosition } from "@/types/api";

export const POSITION_LABELS: Record<PlayerPosition, string> = {
  por: "Portero",
  ceni: "Central izquierdo",
  cenm: "Central",
  cend: "Central derecho",
  lati: "Lateral izquierdo",
  med: "Centrocampista",
  latd: "Lateral derecho",
  del: "Delantero",
  deli: "Delantero izquierdo",
  deld: "Delantero derecho",
};

export const MATCH_STATUS_LABELS: Record<MatchStatus, string> = {
  scheduled: "Programado",
  in_progress: "En vivo",
  completed: "Finalizado",
  postponed: "Aplazado",
  cancelled: "Cancelado",
};

/** Roles that give access. */
export const ROLE_LABELS: Record<string, string> = { admin: "Administrador", team: "Equipo" };

export const FOOT_LABELS: Record<PlayerFoot, string> = { L: "Izquierdo", R: "Derecho" };

const regionNames = new Intl.DisplayNames("es", { type: "region", fallback: "code" });

export function countryName(iso2: string): string {
  try {
    return regionNames.of(iso2.toUpperCase()) ?? iso2;
  } catch {
    return iso2;
  }
}

/** Seasons span two calendar years, for example "2025/26". */
export function seasonLabel(year: number): string {
  return `${year}/${String((year + 1) % 100).padStart(2, "0")}`;
}
