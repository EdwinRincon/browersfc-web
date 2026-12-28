"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { Field, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import type { SelectOption } from "@/features/admin/form-fields";

interface MatchSelectProps {
  matches: SelectOption[];
  selected?: string;
}

/** Stores the chosen match in the URL, so the server loads its lineup. */
export function MatchSelect({ matches, selected }: MatchSelectProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Field className="max-w-md">
      <FieldLabel htmlFor="lineup-match">Partido</FieldLabel>
      <NativeSelect
        id="lineup-match"
        className="w-full"
        defaultValue={selected ?? ""}
        disabled={isPending}
        onChange={(event) => {
          const match = event.target.value;
          startTransition(() => router.push(`/admin/lineups?match=${match}`));
        }}
      >
        <NativeSelectOption value="" disabled>
          Selecciona un partido
        </NativeSelectOption>
        {matches.map((match) => (
          <NativeSelectOption key={match.value} value={match.value}>
            {match.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Field>
  );
}
