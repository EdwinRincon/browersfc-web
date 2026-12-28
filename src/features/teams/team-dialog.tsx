"use client";

import { EntityDialog } from "@/features/admin/components/entity-dialog";
import type { FormField, SelectOption } from "@/features/admin/form-fields";
import type { Team } from "@/types/api";

import { saveTeam } from "./actions";
import { teamSchema } from "./schema";

interface TeamDialogProps {
  team?: Team;
  matches: SelectOption[];
}

export function TeamDialog({ team, matches }: TeamDialogProps) {
  const fields: FormField[] = [
    { name: "full_name", label: "Nombre", type: "text" },
    { name: "short_name", label: "Abreviatura", type: "text" },
    { name: "primary_color", label: "Color principal", type: "color" },
    { name: "secondary_color", label: "Color secundario", type: "color" },
    { name: "shield", label: "URL del escudo", type: "url", wide: true },
    {
      name: "next_match_id",
      label: "Próximo partido",
      type: "select",
      options: matches,
      placeholder: "Sin cambios",
      wide: true,
    },
  ];

  return (
    <EntityDialog
      entityName="equipo"
      entity={team && { id: team.id, label: team.full_name }}
      fields={fields}
      schema={teamSchema}
      defaultValues={{
        full_name: team?.full_name ?? "",
        short_name: team?.short_name ?? "",
        primary_color: team?.primary_color ?? "#3a0e5f",
        secondary_color: team?.secondary_color ?? "#ffffff",
        shield: team?.shield ?? "",
        next_match_id: String(team?.next_match_id ?? ""),
      }}
      save={saveTeam}
    />
  );
}
