"use client";

import type { Route } from "next";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useId, useTransition } from "react";

import { Field, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

import type { SelectOption } from "../form-fields";
import type { ListFilters as Filters } from "../list-params";

interface ListFiltersProps {
  filters: Filters;
  seasons: SelectOption[];
  /** Without them, the list cannot be filtered by team. */
  teams?: SelectOption[];
}

/** Filters of a list. The URL holds them, so the server loads only what they show. */
export function ListFilters({ filters, seasons, teams }: ListFiltersProps) {
  return (
    <div className="flex flex-wrap gap-4">
      <FilterSelect name="season" label="Temporada" value={filters.season} options={seasons} />
      {teams && (
        <FilterSelect
          name="team"
          label="Equipo"
          value={filters.team}
          options={teams}
          allLabel="Todos los equipos"
        />
      )}
    </div>
  );
}

interface FilterSelectProps {
  name: keyof Filters;
  label: string;
  value?: number;
  options: SelectOption[];
  /** Label of the option that removes the filter. */
  allLabel?: string;
}

function FilterSelect({ name, label, value, options, allLabel }: FilterSelectProps) {
  const id = useId();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const select = (selected: string) => {
    const search = new URLSearchParams(searchParams);
    search.delete("page");
    if (selected) search.set(name, selected);
    else search.delete(name);
    startTransition(() => router.push(`${pathname}?${search}` as Route));
  };

  return (
    <Field className="w-56">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <NativeSelect
        // The browser's back button changes the value from outside
        key={value}
        id={id}
        className="w-full"
        defaultValue={String(value ?? "")}
        disabled={isPending}
        onChange={(event) => select(event.target.value)}
      >
        {allLabel && <NativeSelectOption value="">{allLabel}</NativeSelectOption>}
        {options.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </Field>
  );
}
