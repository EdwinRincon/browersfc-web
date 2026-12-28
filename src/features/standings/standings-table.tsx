import type { ReactNode } from "react";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { Standing } from "@/types/api";

const columns: { header: string; title?: string; cell: (row: Standing) => ReactNode }[] = [
  { header: "#", title: "Puesto", cell: (row) => row.rank },
  { header: "Equipo", cell: (row) => row.team.full_name },
  {
    header: "Pts",
    title: "Puntos",
    cell: (row) => <strong className="text-primary">{row.points}</strong>,
  },
  { header: "PJ", title: "Partidos jugados", cell: (row) => row.played },
  { header: "V", title: "Victorias", cell: (row) => row.wins },
  { header: "E", title: "Empates", cell: (row) => row.draws },
  { header: "D", title: "Derrotas", cell: (row) => row.losses },
  { header: "GF", title: "Goles a favor", cell: (row) => row.goals_for },
  { header: "GC", title: "Goles en contra", cell: (row) => row.goals_against },
  {
    header: "DG",
    title: "Diferencia de goles",
    cell: (row) => (row.goal_difference > 0 ? `+${row.goal_difference}` : row.goal_difference),
  },
];

export function StandingsTable({ standings }: { standings: Standing[] }) {
  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableCaption className="sr-only">Clasificación por puntos</TableCaption>
        <TableHeader>
          <TableRow>
            {columns.map(({ header, title }) => (
              <TableHead key={header}>
                {title ? (
                  <abbr title={title} className="no-underline">
                    {header}
                  </abbr>
                ) : (
                  header
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {standings.map((row) => (
            <TableRow
              key={row.team.id}
              className={cn(row.team.is_club && "bg-secondary font-semibold")}
            >
              {columns.map(({ header, cell }) => (
                <TableCell key={header}>{cell(row)}</TableCell>
              ))}
            </TableRow>
          ))}
          {standings.length === 0 && (
            <TableRow>
              <TableCell
                colSpan={columns.length}
                className="h-32 text-center text-muted-foreground"
              >
                Esta temporada todavía no tiene partidos.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
