"use client";

import { EntityDialog } from "@/features/admin/components/entity-dialog";
import { toOptions, type FormField, type SelectOption } from "@/features/admin/form-fields";
import { POSITION_LABELS } from "@/lib/labels";
import type { PlayerStat } from "@/types/api";

import { savePlayerStat } from "./actions";
import { playerStatSchema, playerStatUpdateSchema } from "./schema";

interface PlayerStatDialogProps {
  stat?: PlayerStat;
  players: SelectOption[];
  matches: SelectOption[];
  seasons: SelectOption[];
  teams: SelectOption[];
}

export function PlayerStatDialog({
  stat,
  players,
  matches,
  seasons,
  teams,
}: PlayerStatDialogProps) {
  // The API does not allow moving existing statistics to another player, match or season
  const identityFields: FormField[] = [
    { name: "player_id", label: "Jugador", type: "select", options: players },
    { name: "match_id", label: "Partido", type: "select", options: matches },
    { name: "season_id", label: "Temporada", type: "select", options: seasons },
  ];
  const statFields: FormField[] = [
    {
      name: "team_id",
      label: "Equipo",
      type: "select",
      options: teams,
      placeholder: "Sin asignar",
    },
    { name: "position", label: "Posición", type: "select", options: toOptions(POSITION_LABELS) },
    { name: "minutes_played", label: "Minutos", type: "number", min: 0, max: 120 },
    { name: "goals", label: "Goles", type: "number", min: 0, max: 99 },
    { name: "assists", label: "Asistencias", type: "number", min: 0, max: 99 },
    { name: "saves", label: "Paradas", type: "number", min: 0, max: 99 },
    { name: "yellow_cards", label: "Tarjetas amarillas", type: "number", min: 0, max: 2 },
    { name: "red_cards", label: "Tarjetas rojas", type: "number", min: 0, max: 1 },
    { name: "rating", label: "Valoración (0-100)", type: "number", min: 0, max: 100 },
    { name: "starting", label: "Titular", type: "switch" },
    { name: "is_mvp", label: "MVP del partido", type: "switch" },
  ];

  return (
    <EntityDialog
      entityName="estadísticas"
      entity={stat && { id: stat.id, label: stat.player.nick_name }}
      fields={stat ? statFields : [...identityFields, ...statFields]}
      schema={stat ? playerStatUpdateSchema : playerStatSchema}
      defaultValues={{
        player_id: String(stat?.player_id ?? ""),
        match_id: String(stat?.match_id ?? ""),
        season_id: String(stat?.season_id ?? ""),
        team_id: String(stat?.team_id ?? ""),
        position: stat?.position ?? "",
        minutes_played: String(stat?.minutes_played ?? 0),
        goals: String(stat?.goals ?? 0),
        assists: String(stat?.assists ?? 0),
        saves: String(stat?.saves ?? 0),
        yellow_cards: String(stat?.yellow_cards ?? 0),
        red_cards: String(stat?.red_cards ?? 0),
        rating: String(stat?.rating ?? 0),
        starting: stat?.starting ?? false,
        is_mvp: stat?.is_mvp ?? false,
      }}
      save={savePlayerStat}
    />
  );
}
