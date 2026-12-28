"use client";

import { useId, useState } from "react";

import { Field, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { POSITION_LABELS } from "@/lib/labels";
import type { PlayerShort } from "@/types/api";

import {
  FORMATION_NAMES,
  FORMATIONS,
  selectedPlayers,
  setSlot,
  STARTER_COUNT,
  starterCount,
  type Board,
  type Formation,
  type SlotRef,
} from "./board";
import { LineupSlot } from "./lineup-slot";
import { PlayerPicker } from "./player-picker";

interface LineupBuilderProps {
  board: Board;
  /** Squad of the team. */
  players: PlayerShort[];
  onChange: (board: Board) => void;
}

/** Pitch and bench of one team. */
export function LineupBuilder({ board, players, onChange }: LineupBuilderProps) {
  const formationId = useId();
  const [openSlot, setOpenSlot] = useState<SlotRef | null>(null);

  const names = new Map(players.map((player) => [player.id, player.nick_name]));

  const slotProps = (slot: SlotRef, label: string) => {
    const player = board[slot.group][slot.index] ?? null;
    return {
      label,
      playerName: player === null ? undefined : (names.get(player) ?? `#${player}`),
      onSelect: () => setOpenSlot(slot),
      onClear: () => onChange(setSlot(board, slot, null)),
    };
  };

  return (
    <div className="w-full max-w-md space-y-4">
      <div className="flex items-end justify-between gap-4">
        <Field className="w-32">
          <FieldLabel htmlFor={formationId}>Formación</FieldLabel>
          <NativeSelect
            id={formationId}
            className="w-full"
            value={board.formation}
            onChange={(event) => onChange({ ...board, formation: event.target.value as Formation })}
          >
            {FORMATION_NAMES.map((name) => (
              <NativeSelectOption key={name} value={name}>
                {name}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
        <p className="pb-1 text-sm text-muted-foreground" aria-live="polite">
          {starterCount(board)}/{STARTER_COUNT} titulares
        </p>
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
        <h3 className="mb-2 text-sm font-medium">Suplentes</h3>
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
          if (openSlot) onChange(setSlot(board, openSlot, playerId));
          setOpenSlot(null);
        }}
      />
    </div>
  );
}
