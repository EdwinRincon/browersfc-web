"use client";

import { EntityDialog } from "@/features/admin/components/entity-dialog";
import type { FormField, SelectOption } from "@/features/admin/form-fields";
import { toDateInput } from "@/lib/dates";
import type { PlayerTeam } from "@/types/api";

import { savePlayerTeam } from "./actions";
import { playerTeamSchema } from "./schema";

interface PlayerTeamDialogProps {
  playerTeam?: PlayerTeam;
  players: SelectOption[];
  teams: SelectOption[];
  seasons: SelectOption[];
}

const dateFields: FormField[] = [
  { name: "start_date", label: "Desde", type: "date" },
  { name: "end_date", label: "Hasta (opcional)", type: "date" },
];

export function PlayerTeamDialog({ playerTeam, players, teams, seasons }: PlayerTeamDialogProps) {
  // The API only allows changing the dates of an existing assignment
  const identityFields: FormField[] = [
    { name: "player_id", label: "Jugador", type: "select", options: players, wide: true },
    { name: "team_id", label: "Equipo", type: "select", options: teams },
    { name: "season_id", label: "Temporada", type: "select", options: seasons },
  ];

  return (
    <EntityDialog
      entityName="asignación"
      entity={
        playerTeam && {
          id: playerTeam.id,
          label: `${playerTeam.player.nick_name} en ${playerTeam.team.full_name}`,
        }
      }
      fields={playerTeam ? dateFields : [...identityFields, ...dateFields]}
      schema={playerTeamSchema}
      defaultValues={{
        player_id: String(playerTeam?.player_id ?? ""),
        team_id: String(playerTeam?.team_id ?? ""),
        season_id: String(playerTeam?.season_id ?? ""),
        start_date: toDateInput(playerTeam?.start_date),
        end_date: toDateInput(playerTeam?.end_date),
      }}
      save={savePlayerTeam}
    />
  );
}
