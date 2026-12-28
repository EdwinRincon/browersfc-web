"use client";

import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PlayerShort } from "@/types/api";

import { STAT_LIMITS, type PlayerLine, type StatName } from "./player-line";

const STATS: readonly { name: StatName; short: string; label: string }[] = [
  { name: "minutes_played", short: "Min", label: "Minutos" },
  { name: "goals", short: "Goles", label: "Goles" },
  { name: "assists", short: "Asist.", label: "Asistencias" },
  { name: "saves", short: "Paradas", label: "Paradas" },
  { name: "yellow_cards", short: "Am.", label: "Tarjetas amarillas" },
  { name: "red_cards", short: "Rojas", label: "Tarjetas rojas" },
  { name: "rating", short: "Val.", label: "Valoración de 0 a 100" },
];

interface PlayerLinesTableProps {
  caption: string;
  rows: { player: PlayerShort; line: PlayerLine }[];
  onChange: (playerId: number, name: StatName, text: string) => void;
}

/** What each player of the lineup did in the match. */
export function PlayerLinesTable({ caption, rows, onChange }: PlayerLinesTableProps) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Jugador</TableHead>
            {STATS.map(({ name, short, label }) => (
              <TableHead key={name}>
                <abbr title={label} className="no-underline">
                  {short}
                </abbr>
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map(({ player, line }) => (
            <TableRow key={player.id}>
              <TableCell className="font-medium">{player.nick_name}</TableCell>
              {STATS.map(({ name, label }) => (
                <TableCell key={name}>
                  <Input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={STAT_LIMITS[name]}
                    // An empty box is easier to fill in than a zero, except in the rating
                    value={name === "rating" ? (line.rating ?? "") : line[name] || ""}
                    placeholder={name === "rating" ? "–" : "0"}
                    aria-label={`${label} de ${player.nick_name}`}
                    className="w-14 px-2"
                    onChange={(event) => onChange(player.id, name, event.target.value)}
                  />
                </TableCell>
              ))}
            </TableRow>
          ))}
          {rows.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={STATS.length + 1}
                className="h-20 text-center text-muted-foreground"
              >
                Coloca a los jugadores en el campo para anotar sus datos.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
