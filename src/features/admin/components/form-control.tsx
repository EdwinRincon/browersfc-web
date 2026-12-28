"use client";

import { Controller, type Control, type UseFormRegister } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

import type { FormField, FormValues } from "../form-fields";

interface FormControlProps {
  field: FormField;
  id: string;
  invalid: boolean;
  describedBy?: string;
  control: Control<FormValues>;
  register: UseFormRegister<FormValues>;
}

export function FormControl({
  field,
  id,
  invalid,
  describedBy,
  control,
  register,
}: FormControlProps) {
  const aria = { id, "aria-invalid": invalid, "aria-describedby": describedBy };

  switch (field.type) {
    case "textarea":
      return <Textarea rows={5} {...aria} {...register(field.name)} />;
    case "select":
      return (
        <NativeSelect className="w-full" {...aria} {...register(field.name)}>
          <NativeSelectOption value="">{field.placeholder ?? "Selecciona…"}</NativeSelectOption>
          {field.options.map((option) => (
            <NativeSelectOption key={option.value} value={option.value}>
              {option.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      );
    case "switch":
      return (
        <Controller
          control={control}
          name={field.name}
          render={({ field: { value, onChange, onBlur, ref } }) => (
            <Switch
              {...aria}
              ref={ref}
              checked={value === true}
              onCheckedChange={onChange}
              onBlur={onBlur}
            />
          )}
        />
      );
    case "number":
      return (
        <Input type="number" min={field.min} max={field.max} {...aria} {...register(field.name)} />
      );
    default:
      return <Input type={field.type} {...aria} {...register(field.name)} />;
  }
}
