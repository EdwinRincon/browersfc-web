"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { POSITION_LABELS } from "@/lib/labels";
import type { Lineup, PlayerShort } from "@/types/api";

import { saveMatchLineup } from "./actions";
import {
  createBoard,
  FORMATION_NAMES,
  FORMATIONS,
  selectedPlayers,
  setSlot,
  STARTER_COUNT,
  starterCount,
  toLineupEntries,
  type Formation,
  type SlotRef,
} from "./board";
import { LineupSlot } from "./lineup-slot";
import { PlayerPicker } from "./player-picker";

interface LineupBuilderProps {
  matchId: number;
  savedLineup: Lineup[];
  players: PlayerShort[];
}

export function LineupBuilder({ matchId, savedLineup, players }: LineupBuilderProps) {
  const [board, setBoard] = useState(() => createBoard(savedLineup));
  const [openSlot, setOpenSlot] = useState<SlotRef | null>(null);
  const [isPending, startTransition] = useTransition();

  const names = new Map(players.map((player) => [player.id, player.nick_name]));
  const starters = starterCount(board);

  const slotProps = (slot: SlotRef, label: string) => {
    const player = board[slot.group][slot.index] ?? null;
    return {
      label,
      playerName: player === null ? undefined : (names.get(player) ?? `#${player}`),
      onSelect: () => setOpenSlot(slot),
      onClear: () => setBoard(setSlot(board, slot, null)),
    };
  };

  const save = () =>
    startTransition(async () => {
      const result = await saveMatchLineup({ matchId, entries: toLineupEntries(board, players) });
      if (result.ok) {
        toast.success("Alineación guardada");
      } else {
        toast.error(result.message);
      }
    });

  return (
    <section aria-label="Alineación" className="max-w-md space-y-4">
      <div className="flex items-end justify-between gap-4">
        <Field className="w-32">
          <FieldLabel htmlFor="lineup-formation">Formación</FieldLabel>
          <NativeSelect
            id="lineup-formation"
            className="w-full"
            value={board.formation}
            onChange={(event) => setBoard({ ...board, formation: event.target.value as Formation })}
          >
            {FORMATION_NAMES.map((name) => (
              <NativeSelectOption key={name} value={name}>
                {name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <p className="pb-1 text-sm text-muted-foreground" aria-live="polite">
          {starters}/{STARTER_COUNT} titulares
        </p>
        <Button disabled={starters < STARTER_COUNT || isPending} onClick={save}>
          {isPending && <Spinner />}
          Guardar alineación
        </Button>
      </div>

      <div className="relative aspect-3/4 overflow-hidden rounded-2xl border-4 border-green-800 bg-linear-to-br from-green-600 to-green-700">
        <div aria-hidden className="absolute inset-4 rounded-lg border-2 border-white/30" />
        <div aria-hidden className="absolute inset-x-4 top-1/2 border-t-2 border-white/30" />
        {FORMATIONS[board.formation].map((slot, index) => (
          <div
            key={slot.position}
            className="absolute -translate-1/2"
            style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
          >
            <LineupSlot
              {...slotProps({ group: "starters", index }, POSITION_LABELS[slot.position])}
            />
          </div>
        ))}
      </div>

      <div>
        <h2 className="mb-2 text-sm font-medium">Suplentes</h2>
        <div className="flex flex-wrap gap-2">
          {board.substitutes.map((_, index) => (
            <LineupSlot
              key={index}
              {...slotProps({ group: "substitutes", index }, `Suplente ${index + 1}`)}
            />
          ))}
        </div>
      </div>

      <PlayerPicker
        open={openSlot !== null}
        players={players}
        unavailable={selectedPlayers(board)}
        onClose={() => setOpenSlot(null)}
        onPick={(playerId) => {
          if (openSlot) setBoard(setSlot(board, openSlot, playerId));
          setOpenSlot(null);
        }}
      />
    </section>
  );
}
