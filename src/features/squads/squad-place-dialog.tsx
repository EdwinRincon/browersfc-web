"use client";

import { EntityDialog } from "@/features/admin/components/entity-dialog";
import type { FormField, SelectOption } from "@/features/admin/form-fields";
import type { ListFilters } from "@/features/admin/list-params";
import type { PlayerTeam } from "@/types/api";

import { saveSquadPlace } from "./actions";
import { squadPlaceSchema } from "./schema";

const numberField: FormField = {
  name: "squad_number",
  label: "Dorsal (opcional)",
  type: "number",
  min: 1,
  max: 99,
};

interface AddToSquadDialogProps {
  players: SelectOption[];
  teams: SelectOption[];
  seasons: SelectOption[];
  /** Squad on screen, which the form starts with. */
  filters: ListFilters;
}

export function AddToSquadDialog({ players, teams, seasons, filters }: AddToSquadDialogProps) {
  const fields: FormField[] = [
    { name: "player_id", label: "Jugador", type: "select", options: players },
    numberField,
    { name: "team_id", label: "Equipo", type: "select", options: teams },
    { name: "season_id", label: "Temporada", type: "select", options: seasons },
  ];

  return (
    <EntityDialog
      entityName="jugador a la plantilla"
      fields={fields}
      schema={squadPlaceSchema}
      defaultValues={{
        player_id: "",
        team_id: String(filters.team ?? ""),
        season_id: String(filters.season ?? ""),
        squad_number: "",
      }}
      save={saveSquadPlace}
    />
  );
}

export function SquadNumberDialog({ place }: { place: PlayerTeam }) {
  return (
    <EntityDialog
      entityName="dorsal"
      entity={{ id: place.id, label: `${place.player.nick_name} en ${place.team.full_name}` }}
      fields={[numberField]}
      schema={squadPlaceSchema}
      defaultValues={{
        player_id: String(place.player.id),
        team_id: String(place.team.id),
        season_id: String(place.season.id),
        squad_number: String(place.squad_number ?? ""),
      }}
      save={saveSquadPlace}
    />
  );
}
