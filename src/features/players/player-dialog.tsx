"use client";

import { EntityDialog } from "@/features/admin/components/entity-dialog";
import { toOptions, type FormField } from "@/features/admin/form-fields";
import { toDateInput } from "@/lib/dates";
import { FOOT_LABELS, POSITION_LABELS } from "@/lib/labels";
import type { Player } from "@/types/api";

import { savePlayer } from "./actions";
import { playerSchema } from "./schema";

const fields: FormField[] = [
  { name: "nick_name", label: "Apodo", type: "text" },
  { name: "position", label: "Posición", type: "select", options: toOptions(POSITION_LABELS) },
  { name: "foot", label: "Pie hábil", type: "select", options: toOptions(FOOT_LABELS) },
  { name: "birth_date", label: "Fecha de nacimiento (opcional)", type: "date" },
  { name: "height", label: "Altura (cm)", type: "number", min: 100, max: 220 },
  { name: "country_iso2", label: "País (código ISO)", type: "text" },
  { name: "secondary_country_iso2", label: "Segundo país (opcional)", type: "text" },
  { name: "injured", label: "Lesionado", type: "switch" },
  { name: "career_summary", label: "Resumen de carrera", type: "textarea", wide: true },
];

export function PlayerDialog({ player }: { player?: Player }) {
  return (
    <EntityDialog
      entityName="jugador"
      entity={player && { id: player.id, label: player.nick_name }}
      fields={fields}
      schema={playerSchema}
      defaultValues={{
        nick_name: player?.nick_name ?? "",
        position: player?.position ?? "",
        foot: player?.foot ?? "",
        birth_date: toDateInput(player?.birth_date ?? undefined),
        height: String(player?.height ?? ""),
        country_iso2: player?.country_iso2 ?? "",
        secondary_country_iso2: player?.secondary_country_iso2 ?? "",
        injured: player?.injured ?? false,
        career_summary: player?.career_summary ?? "",
      }}
      save={savePlayer}
    />
  );
}
