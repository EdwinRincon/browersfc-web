import type { Lineup, PlayerPosition, PlayerShort } from "@/types/api";

/** Place of a starter on the pitch, as percentages from the top left corner. */
export interface PitchSlot {
  position: PlayerPosition;
  x: number;
  y: number;
}

/** Seven-a-side formations. */
export const FORMATIONS = {
  "3-2-1": [
    { position: "por", x: 50, y: 85 },
    { position: "ceni", x: 25, y: 65 },
    { position: "cenm", x: 50, y: 65 },
    { position: "cend", x: 75, y: 65 },
    { position: "lati", x: 35, y: 45 },
    { position: "latd", x: 65, y: 45 },
    { position: "del", x: 50, y: 25 },
  ],
  "2-3-1": [
    { position: "por", x: 50, y: 85 },
    { position: "ceni", x: 30, y: 65 },
    { position: "cend", x: 70, y: 65 },
    { position: "lati", x: 20, y: 45 },
    { position: "med", x: 50, y: 45 },
    { position: "latd", x: 80, y: 45 },
    { position: "del", x: 50, y: 25 },
  ],
} as const satisfies Record<string, readonly PitchSlot[]>;

export type Formation = keyof typeof FORMATIONS;

export const FORMATION_NAMES = Object.keys(FORMATIONS) as Formation[];
export const STARTER_COUNT = 7;
const MIN_SUBSTITUTE_SLOTS = 7;

type PlayerId = number;

export interface Board {
  formation: Formation;
  /** Player in each slot of the formation. */
  starters: readonly (PlayerId | null)[];
  substitutes: readonly (PlayerId | null)[];
}

export interface SlotRef {
  group: "starters" | "substitutes";
  index: number;
}

export interface LineupEntry {
  player_id: PlayerId;
  position: PlayerPosition;
  starting: boolean;
}

function bestFormation(starters: readonly Lineup[]): Formation {
  const positions = new Set(starters.map((lineup) => lineup.position));
  const score = (formation: Formation) =>
    FORMATIONS[formation].filter((slot) => positions.has(slot.position)).length;
  return FORMATION_NAMES.reduce((best, name) => (score(name) > score(best) ? name : best));
}

/** Places the saved lineup of a match on the board. */
export function createBoard(lineups: readonly Lineup[]): Board {
  const starting = lineups.filter((lineup) => lineup.starting);
  const formation = bestFormation(starting);

  const starters: (PlayerId | null)[] = FORMATIONS[formation].map(() => null);
  const withoutSlot: PlayerId[] = [];
  for (const lineup of starting) {
    const index = FORMATIONS[formation].findIndex(
      (slot, slotIndex) => slot.position === lineup.position && starters[slotIndex] === null,
    );
    if (index === -1) withoutSlot.push(lineup.player_id);
    else starters[index] = lineup.player_id;
  }
  for (const [index, player] of starters.entries()) {
    starters[index] = player ?? withoutSlot.shift() ?? null;
  }

  const substitutes: (PlayerId | null)[] = [
    ...withoutSlot,
    ...lineups.filter((lineup) => !lineup.starting).map((lineup) => lineup.player_id),
  ];
  while (substitutes.length < MIN_SUBSTITUTE_SLOTS) substitutes.push(null);

  return { formation, starters, substitutes };
}

export function setSlot(board: Board, slot: SlotRef, player: PlayerId | null): Board {
  return { ...board, [slot.group]: board[slot.group].with(slot.index, player) };
}

export function selectedPlayers(board: Board): Set<PlayerId> {
  return new Set([...board.starters, ...board.substitutes].filter((id) => id !== null));
}

export function starterCount(board: Board): number {
  return board.starters.filter((id) => id !== null).length;
}

/** Converts the board into the entries to save. Substitutes keep their usual position. */
export function toLineupEntries(board: Board, players: readonly PlayerShort[]): LineupEntry[] {
  const usualPosition = new Map(players.map((player) => [player.id, player.position]));
  const starters = FORMATIONS[board.formation].map((slot, index) => ({
    player_id: board.starters[index] ?? null,
    position: slot.position,
    starting: true,
  }));
  const substitutes = board.substitutes.map((player) => ({
    player_id: player,
    position: player === null ? undefined : usualPosition.get(player),
    starting: false,
  }));

  return [...starters, ...substitutes].filter(
    (entry): entry is LineupEntry => entry.player_id !== null && entry.position !== undefined,
  );
}

export interface LineupChanges {
  create: LineupEntry[];
  update: { id: number; entry: LineupEntry }[];
  remove: number[];
}

/** Finds the writes that turn the saved lineup of a match into the wanted one. */
export function planLineupChanges(
  saved: readonly Lineup[],
  wanted: readonly LineupEntry[],
): LineupChanges {
  const pending = new Map(wanted.map((entry) => [entry.player_id, entry]));
  const changes: LineupChanges = { create: [], update: [], remove: [] };

  for (const lineup of saved) {
    const entry = pending.get(lineup.player_id);
    if (!entry) {
      changes.remove.push(lineup.id);
      continue;
    }
    pending.delete(lineup.player_id);
    if (entry.position !== lineup.position || entry.starting !== lineup.starting) {
      changes.update.push({ id: lineup.id, entry });
    }
  }

  changes.create.push(...pending.values());
  return changes;
}
