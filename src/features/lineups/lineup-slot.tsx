"use client";

import { PlusIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface LineupSlotProps {
  /** Role of the slot, for example "Portero". */
  label: string;
  playerName?: string;
  onSelect: () => void;
  onClear: () => void;
}

export function LineupSlot({ label, playerName, onSelect, onClear }: LineupSlotProps) {
  return (
    <div className="flex w-20 flex-col items-center gap-1">
      <div className="relative">
        <button
          type="button"
          onClick={onSelect}
          aria-label={
            playerName ? `Cambiar ${label}: ${playerName}` : `Elegir jugador para ${label}`
          }
          className={cn(
            "flex size-12 items-center justify-center rounded-full border-2 text-sm font-bold shadow-md transition-transform outline-none hover:scale-105 focus-visible:ring-3 focus-visible:ring-ring",
            playerName
              ? "border-background bg-primary text-primary-foreground"
              : "border-dashed border-muted-foreground bg-background/90 text-muted-foreground",
          )}
        >
          {playerName ? playerName.slice(0, 2).toUpperCase() : <PlusIcon className="size-5" />}
        </button>
        {playerName && (
          <Button
            type="button"
            variant="secondary"
            size="icon-xs"
            className="absolute -top-2 -right-2 rounded-full"
            aria-label={`Quitar a ${playerName}`}
            onClick={onClear}
          >
            <XIcon />
          </Button>
        )}
      </div>
      <span className="max-w-full truncate rounded bg-background/90 px-1 text-xs text-foreground">
        {playerName ?? label}
      </span>
    </div>
  );
}
