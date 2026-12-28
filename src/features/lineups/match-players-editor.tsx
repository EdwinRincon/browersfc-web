"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Spinner } from "@/components/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRecentLogin } from "@/features/access/use-recent-login";
import type { MatchPlayer, PlayerShort, TeamShort } from "@/types/api";

import { saveMatchPlayers } from "./actions";
import { createBoard, toLineupEntries, type Board } from "./board";
import { LineupBuilder } from "./lineup-builder";
import { EMPTY_LINE, setStat, type PlayerLine, type StatName } from "./player-line";
import { PlayerLinesTable } from "./player-lines-table";

export interface MatchSide {
  team: TeamShort;
  squad: PlayerShort[];
  /** Goals of the team in the result. */
  goals: number;
}

interface MatchPlayersEditorProps {
  matchId: number;
  sides: MatchSide[];
  savedPlayers: MatchPlayer[];
  savedMvp?: number;
  /** Whether the match has started, so that its players have something to note down. */
  hasStarted: boolean;
}

/** Edits the lineups of both teams, what each player did and the MVP, and saves all together. */
export function MatchPlayersEditor({
  matchId,
  sides,
  savedPlayers,
  savedMvp,
  hasStarted,
}: MatchPlayersEditorProps) {
  const [boards, setBoards] = useState<Record<number, Board>>(() =>
    Object.fromEntries(
      sides.map(({ team }) => [
        team.id,
        createBoard(savedPlayers.filter((player) => player.team_id === team.id)),
      ]),
    ),
  );
  // It keeps the data of a player who leaves the lineup, in case it was a mistake
  const [lines, setLines] = useState<Record<number, PlayerLine>>(() =>
    Object.fromEntries(savedPlayers.map(({ player, ...line }) => [player.id, line])),
  );
  const [mvp, setMvp] = useState<number | null>(savedMvp ?? null);
  const [isPending, startTransition] = useTransition();
  const { run, confirmation } = useRecentLogin();

  const teams = sides.map((side) => {
    const board = boards[side.team.id] ?? createBoard([]);
    const names = new Map(side.squad.map((player) => [player.id, player]));
    const lineup = toLineupEntries(board, side.squad).flatMap((entry) => {
      const player = names.get(entry.player_id);
      return player ? [{ entry, player, line: lines[player.id] ?? EMPTY_LINE }] : [];
    });
    return { ...side, board, lineup };
  });
  const lineup = teams.flatMap((team) => team.lineup);
  const currentMvp = lineup.some(({ player }) => player.id === mvp) ? mvp : null;

  const changeStat = (playerId: number, name: StatName, text: string) =>
    setLines({ ...lines, [playerId]: setStat(lines[playerId] ?? EMPTY_LINE, name, text) });

  const save = () =>
    startTransition(async () => {
      const players = teams.flatMap((team) =>
        team.lineup.map(({ entry, line }) => ({ ...line, ...entry, team_id: team.team.id })),
      );
      const result = await run(() =>
        saveMatchPlayers(matchId, { players, mvp_player_id: currentMvp }),
      );
      if (result.ok) toast.success("Partido guardado");
      else toast.error(result.message);
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        {hasStarted && (
          <Field className="w-64">
            <FieldLabel htmlFor="match-mvp">MVP</FieldLabel>
            <NativeSelect
              id="match-mvp"
              className="w-full"
              value={String(currentMvp ?? "")}
              onChange={(event) => setMvp(Number(event.target.value) || null)}
            >
              <NativeSelectOption value="">Sin asignar</NativeSelectOption>
              {lineup.map(({ player }) => (
                <NativeSelectOption key={player.id} value={String(player.id)}>
                  {player.nick_name}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Field>
        )}
        <Button className="ml-auto" disabled={isPending} onClick={save}>
          {isPending && <Spinner />}
          Guardar partido
        </Button>
      </div>

      <Tabs defaultValue={sides[0]?.team.id} className="gap-6">
        <TabsList>
          {sides.map(({ team }) => (
            <TabsTrigger key={team.id} value={team.id} className="px-4">
              {team.full_name}
            </TabsTrigger>
          ))}
        </TabsList>
        {teams.map(({ team, squad, goals, board, lineup: players }) => (
          <TabsContent
            key={team.id}
            value={team.id}
            className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,28rem)_minmax(0,1fr)]"
          >
            <LineupBuilder
              board={board}
              players={squad}
              onChange={(changed) => setBoards({ ...boards, [team.id]: changed })}
            />
            {hasStarted && (
              <div className="space-y-2">
                <PlayerLinesTable
                  caption={`Datos de los jugadores de ${team.full_name}`}
                  rows={players}
                  onChange={changeStat}
                />
                <p className="text-sm text-muted-foreground">
                  Goles anotados: {players.reduce((sum, { line }) => sum + line.goals, 0)} de{" "}
                  {goals}. Pueden faltar los goles en propia puerta.
                </p>
              </div>
            )}
          </TabsContent>
        ))}
      </Tabs>
      {confirmation}
    </div>
  );
}
