"use client";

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
import type { PlayerShort } from "@/types/api";

interface ScorerDialogProps {
  teamName: string;
  players: PlayerShort[];
  disabled: boolean;
  className?: string;
  onChoose: (playerId?: number) => void;
}

/** Button for a goal of the club, which asks who scored it. */
export function ScorerDialog({
  teamName,
  players,
  disabled,
  className,
  onChoose,
}: ScorerDialogProps) {
  const [open, setOpen] = useState(false);
  const choose = (playerId?: number) => {
    setOpen(false);
    onChoose(playerId);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button disabled={disabled} className={className} />}>
        Gol de {teamName}
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>¿Quién ha marcado?</DialogTitle>
          <DialogDescription>
            {players.length > 0
              ? "Al elegirlo se anota el gol y se avisa a los aficionados."
              : "El partido no tiene alineación, así que el gol se anota sin goleador."}
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2">
          {players.map((player) => (
            <Button
              key={player.id}
              variant="outline"
              className="h-14 text-base whitespace-normal"
              onClick={() => choose(player.id)}
            >
              {player.nick_name}
            </Button>
          ))}
          <Button
            variant="secondary"
            className="col-span-2 h-14 text-base"
            onClick={() => choose()}
          >
            Sin goleador o en propia puerta
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
