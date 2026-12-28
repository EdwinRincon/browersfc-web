"use client";

import { EntityDialog } from "@/features/admin/components/entity-dialog";
import { toOptions, type FormField, type SelectOption } from "@/features/admin/form-fields";
import { toDateTimeInput } from "@/lib/dates";
import { MATCH_STATUS_LABELS } from "@/lib/labels";
import type { Match } from "@/types/api";

import { saveMatch } from "./actions";
import { matchLabel } from "./label";
import { matchSchema } from "./schema";

interface MatchDialogProps {
  match?: Match;
  teams: SelectOption[];
  seasons: SelectOption[];
  players: SelectOption[];
}

export function MatchDialog({ match, teams, seasons, players }: MatchDialogProps) {
  const fields: FormField[] = [
    { name: "home_team_id", label: "Equipo local", type: "select", options: teams },
    { name: "away_team_id", label: "Equipo visitante", type: "select", options: teams },
    { name: "home_goals", label: "Goles local", type: "number", min: 0, max: 99 },
    { name: "away_goals", label: "Goles visitante", type: "number", min: 0, max: 99 },
    {
      name: "kickoff",
      label: "Fecha y hora",
      type: "datetime-local",
      description: "Hora peninsular española.",
    },
    { name: "location", label: "Lugar", type: "text" },
    {
      name: "status",
      label: "Estado",
      type: "select",
      options: toOptions(MATCH_STATUS_LABELS),
    },
    { name: "season_id", label: "Temporada", type: "select", options: seasons },
    {
      name: "mvp_player_id",
      label: "MVP",
      type: "select",
      options: players,
      placeholder: "Sin asignar",
      wide: true,
    },
  ];

  return (
    <EntityDialog
      entityName="partido"
      entity={match && { id: match.id, label: matchLabel(match) }}
      fields={fields}
      schema={matchSchema}
      defaultValues={{
        home_team_id: String(match?.home_team.id ?? ""),
        away_team_id: String(match?.away_team.id ?? ""),
        home_goals: String(match?.home_goals ?? 0),
        away_goals: String(match?.away_goals ?? 0),
        kickoff: toDateTimeInput(match?.kickoff),
        location: match?.location ?? "",
        status: match?.status ?? "scheduled",
        season_id: String(match?.season.id ?? ""),
        mvp_player_id: String(match?.mvp_player?.id ?? ""),
      }}
      save={saveMatch}
    />
  );
}
