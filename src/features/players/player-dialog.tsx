"use client";

import { EntityDialog } from "@/features/admin/components/entity-dialog";
import { toOptions, type FormField } from "@/features/admin/form-fields";
import { FOOT_LABELS, POSITION_LABELS } from "@/lib/labels";
import type { Player } from "@/types/api";

import { savePlayer } from "./actions";
import { playerSchema } from "./schema";

const ratingField: FormField = {
  name: "rating",
  label: "Valoración (0-100)",
  type: "number",
  min: 0,
  max: 100,
};

const fields: FormField[] = [
  { name: "nick_name", label: "Apodo", type: "text" },
  { name: "squad_number", label: "Dorsal", type: "number", min: 1, max: 99 },
  { name: "position", label: "Posición", type: "select", options: toOptions(POSITION_LABELS) },
  { name: "foot", label: "Pie hábil", type: "select", options: toOptions(FOOT_LABELS) },
  { name: "age", label: "Edad", type: "number", min: 16, max: 50 },
  { name: "height", label: "Altura (cm)", type: "number", min: 100, max: 220 },
  { name: "country_iso2", label: "País (código ISO)", type: "text" },
  { name: "secondary_country_iso2", label: "Segundo país (opcional)", type: "text" },
  { name: "career_summary", label: "Resumen de carrera", type: "textarea", wide: true },
];

export function PlayerDialog({ player }: { player?: Player }) {
  return (
    <EntityDialog
      entityName="jugador"
      entity={player && { id: player.id, label: player.nick_name }}
      // The API does not accept a rating for new players
      fields={player ? [...fields, ratingField] : fields}
      schema={playerSchema}
      defaultValues={{
        nick_name: player?.nick_name ?? "",
        squad_number: String(player?.squad_number ?? ""),
        position: player?.position ?? "",
        foot: player?.foot ?? "",
        age: String(player?.age ?? ""),
        height: String(player?.height ?? ""),
        country_iso2: player?.country_iso2 ?? "",
        secondary_country_iso2: player?.secondary_country_iso2 ?? "",
        rating: String(player?.rating ?? 0),
        career_summary: player?.career_summary ?? "",
      }}
      save={savePlayer}
    />
  );
}
