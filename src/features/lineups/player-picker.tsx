"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { POSITION_LABELS } from "@/lib/labels";
import type { PlayerShort } from "@/types/api";

interface PlayerPickerProps {
  open: boolean;
  players: PlayerShort[];
  /** Players already in the lineup, who cannot be chosen again. */
  unavailable: ReadonlySet<number>;
  onPick: (playerId: number) => void;
  onClose: () => void;
}

export function PlayerPicker({ open, players, unavailable, onPick, onClose }: PlayerPickerProps) {
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Elegir jugador</DialogTitle>
          <DialogDescription>Cada jugador solo puede aparecer una vez.</DialogDescription>
        </DialogHeader>
        <ul className="max-h-80 space-y-1 overflow-y-auto">
          {players.map((player) => (
            <li key={player.id}>
              <Button
                variant="ghost"
                className="w-full justify-between"
                disabled={unavailable.has(player.id)}
                onClick={() => onPick(player.id)}
              >
                {player.nick_name}
                <span className="text-xs text-muted-foreground">
                  {POSITION_LABELS[player.position]}
                </span>
              </Button>
            </li>
          ))}
        </ul>
        {players.length === 0 && (
          <p className="text-sm text-muted-foreground">
            El equipo no tiene jugadores esta temporada. Añádelos en Plantillas.
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}
