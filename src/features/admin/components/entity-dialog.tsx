"use client";

import { PencilIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import type { ActionResult, EntityId } from "../action-result";
import { EntityForm, type EntityFormProps } from "./entity-form";

interface EntityDialogProps extends Pick<EntityFormProps, "fields" | "schema" | "defaultValues"> {
  /** Singular name of the entity, in lower case. */
  entityName: string;
  /** Entity to edit. Without it, the dialog creates a new one. */
  entity?: { id: EntityId; label: string };
  save: (id: EntityId | null, values: EntityFormProps["defaultValues"]) => Promise<ActionResult>;
}

/** Button that opens the create or edit form of an entity. */
export function EntityDialog({ entityName, entity, save, ...form }: EntityDialogProps) {
  const [open, setOpen] = useState(false);
  const title = entity ? `Editar ${entityName}` : `Añadir ${entityName}`;

  const trigger = entity ? (
    <Button variant="ghost" size="icon" aria-label={`${title}: ${entity.label}`} />
  ) : (
    <Button />
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger}>
        {entity ? (
          <PencilIcon />
        ) : (
          <>
            <PlusIcon data-icon="inline-start" />
            {title}
          </>
        )}
      </DialogTrigger>
      <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {entity ? entity.label : "Completa los datos y guarda los cambios."}
          </DialogDescription>
        </DialogHeader>
        <EntityForm
          {...form}
          onSubmit={(values) => save(entity?.id ?? null, values)}
          onSuccess={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
