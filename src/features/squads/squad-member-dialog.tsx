"use client";

import { EntityDialog } from "@/features/admin/components/entity-dialog";
import type { FormField, SelectOption } from "@/features/admin/form-fields";
import type { SquadMember } from "@/types/api";

import { saveSquadMember } from "./actions";
import { squadMemberSchema } from "./schema";

const numberField: FormField = {
  name: "squad_number",
  label: "Dorsal (opcional)",
  type: "number",
  min: 1,
  max: 99,
};

interface AddToSquadDialogProps {
  players: SelectOption[];
  seasons: SelectOption[];
  /** Season on screen, which the form starts with. */
  defaultSeason?: number;
}

export function AddToSquadDialog({ players, seasons, defaultSeason }: AddToSquadDialogProps) {
  const fields: FormField[] = [
    { name: "player_id", label: "Jugador", type: "select", options: players },
    numberField,
    { name: "season_id", label: "Temporada", type: "select", options: seasons },
  ];

  return (
    <EntityDialog
      entityName="jugador a la plantilla"
      fields={fields}
      schema={squadMemberSchema}
      defaultValues={{
        player_id: "",
        season_id: String(defaultSeason ?? ""),
        squad_number: "",
      }}
      save={saveSquadMember}
    />
  );
}

export function SquadNumberDialog({ member }: { member: SquadMember }) {
  return (
    <EntityDialog
      entityName="dorsal"
      entity={{ id: member.id, label: member.player.nick_name }}
      fields={[numberField]}
      schema={squadMemberSchema}
      defaultValues={{
        player_id: String(member.player.id),
        season_id: String(member.season.id),
        squad_number: String(member.squad_number ?? ""),
      }}
      save={saveSquadMember}
    />
  );
}
