"use client";

import { EntityDialog } from "@/features/admin/components/entity-dialog";
import type { FormField } from "@/features/admin/form-fields";
import { toDateInput } from "@/lib/dates";
import { seasonLabel } from "@/lib/labels";
import type { Season } from "@/types/api";

import { saveSeason } from "./actions";
import { seasonSchema } from "./schema";

const fields: FormField[] = [
  {
    name: "year",
    label: "Año de inicio",
    type: "number",
    min: 1999,
    max: 2100,
    wide: true,
  },
  { name: "start_date", label: "Fecha de inicio", type: "date" },
  { name: "end_date", label: "Fecha de fin", type: "date" },
];

export function SeasonDialog({ season }: { season?: Season }) {
  return (
    <EntityDialog
      entityName="temporada"
      entity={season && { id: season.id, label: seasonLabel(season.year) }}
      fields={fields}
      schema={seasonSchema}
      defaultValues={{
        year: String(season?.year ?? ""),
        start_date: toDateInput(season?.start_date),
        end_date: toDateInput(season?.end_date),
      }}
      save={saveSeason}
    />
  );
}
