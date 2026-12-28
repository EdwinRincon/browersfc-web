"use client";

import { EntityDialog } from "@/features/admin/components/entity-dialog";
import type { FormField, SelectOption } from "@/features/admin/form-fields";
import type { TeamStats } from "@/types/api";

import { saveTeamStats } from "./actions";
import { teamStatsSchema } from "./schema";

interface TeamStatsDialogProps {
  stats?: TeamStats;
  teams: SelectOption[];
  seasons: SelectOption[];
}

export function TeamStatsDialog({ stats, teams, seasons }: TeamStatsDialogProps) {
  const fields: FormField[] = [
    { name: "team_id", label: "Equipo", type: "select", options: teams },
    { name: "season_id", label: "Temporada", type: "select", options: seasons },
    { name: "wins", label: "Victorias", type: "number", min: 0 },
    { name: "draws", label: "Empates", type: "number", min: 0 },
    { name: "losses", label: "Derrotas", type: "number", min: 0 },
    { name: "points", label: "Puntos", type: "number", min: 0 },
    { name: "goals_for", label: "Goles a favor", type: "number", min: 0 },
    { name: "goals_against", label: "Goles en contra", type: "number", min: 0 },
    { name: "rank", label: "Clasificación", type: "number", min: 0 },
  ];

  return (
    <EntityDialog
      entityName="clasificación"
      entity={stats && { id: stats.id, label: stats.team?.full_name ?? "Equipo" }}
      fields={fields}
      schema={teamStatsSchema}
      defaultValues={{
        team_id: String(stats?.team_id ?? ""),
        season_id: String(stats?.season_id ?? ""),
        wins: String(stats?.wins ?? 0),
        draws: String(stats?.draws ?? 0),
        losses: String(stats?.losses ?? 0),
        points: String(stats?.points ?? 0),
        goals_for: String(stats?.goals_for ?? 0),
        goals_against: String(stats?.goals_against ?? 0),
        rank: String(stats?.rank ?? 0),
      }}
      save={saveTeamStats}
    />
  );
}
