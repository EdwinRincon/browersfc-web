"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useId, useTransition } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useRecentLogin } from "@/features/access/use-recent-login";
import { cn } from "@/lib/utils";

import type { ActionResult } from "../action-result";
import type { FormField, FormSchema, FormValues } from "../form-fields";
import { FormControl } from "./form-control";

export interface EntityFormProps {
  fields: readonly FormField[];
  schema: FormSchema;
  defaultValues: FormValues;
  onSubmit: (values: FormValues) => Promise<ActionResult>;
  onSuccess: () => void;
}

export function EntityForm({
  fields,
  schema,
  defaultValues,
  onSubmit,
  onSuccess,
}: EntityFormProps) {
  const formId = useId();
  const [isPending, startTransition] = useTransition();
  const { run, confirmation } = useRecentLogin();
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    // The server parses the values again, so the form submits them as they were entered
    resolver: zodResolver(schema, undefined, { raw: true }),
    defaultValues,
  });

  const submit = handleSubmit((values) =>
    startTransition(async () => {
      const result = await run(() => onSubmit(values));
      if (result.ok) {
        toast.success("Cambios guardados");
        onSuccess();
        return;
      }

      toast.error(result.message);
      for (const [name, message] of Object.entries(result.fieldErrors ?? {})) {
        if (name in defaultValues) setError(name, { message });
      }
    }),
  );

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-col gap-4">
      <FieldGroup className="-mx-1 grid gap-4 overflow-y-auto px-1 pb-1 sm:grid-cols-2">
        {fields.map((field) => {
          const id = `${formId}-${field.name}`;
          const error = errors[field.name];
          const descriptionId = field.description ? `${id}-description` : undefined;
          const errorId = error ? `${id}-error` : undefined;

          return (
            <Field
              key={field.name}
              data-invalid={error !== undefined}
              orientation={field.type === "switch" ? "horizontal" : "vertical"}
              className={cn(field.wide && "sm:col-span-2")}
            >
              <FieldLabel htmlFor={id}>{field.label}</FieldLabel>
              <FormControl
                field={field}
                id={id}
                invalid={error !== undefined}
                describedBy={[descriptionId, errorId].filter(Boolean).join(" ") || undefined}
                control={control}
                register={register}
              />
              {field.description && (
                <FieldDescription id={descriptionId}>{field.description}</FieldDescription>
              )}
              <FieldError id={errorId}>{error?.message}</FieldError>
            </Field>
          );
        })}
      </FieldGroup>
      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>Cancelar</DialogClose>
        <Button type="submit" disabled={isPending}>
          {isPending && <Spinner />}
          Guardar
        </Button>
      </DialogFooter>
      {confirmation}
    </form>
  );
}
