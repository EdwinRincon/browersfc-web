"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import type { ActionResult } from "@/features/admin/action-result";
import { closeCamera } from "@/features/cameras/actions";
import { CameraList } from "@/features/cameras/camera-list";
import { ChatModeration } from "@/features/chat/chat-moderation";
import type { Goal, Match, PlayerShort, TeamShort } from "@/types/api";

import { addGoal, finishMatch, startMatch, undoGoal } from "./actions";
import { ConfirmButton } from "./confirm-button";
import { goalTeam } from "./goal";
import { GoalList } from "./goal-list";
import { ScorerDialog } from "./scorer-dialog";
import { useLiveMatch } from "./use-live-match";

const BIG_BUTTON = "h-auto min-h-16 w-full px-4 py-3 text-lg whitespace-normal";

interface LivePanelProps {
  match: Match;
  goals: Goal[];
  /** Players in the lineup of the club. */
  players: PlayerShort[];
}

/** Controls of a match while it is played, made to be used with one hand on a phone. */
export function LivePanel({ match, goals, players }: LivePanelProps) {
  // Another administrator may be using it too
  const { live, isOffline } = useLiveMatch(match, goals);
  const [isPending, startTransition] = useTransition();

  const run = (action: () => Promise<ActionResult>, done: string) =>
    startTransition(async () => {
      const result = await action();
      if (result.ok) toast.success(done);
      else toast.error(result.message);
    });

  const lastGoal = live.goals.at(-1);

  const goalButton = (team: TeamShort) => {
    const add = (playerId?: number) =>
      run(
        // With the last goal, the API rejects a repeated one, for example after losing coverage
        () =>
          addGoal(match.id, {
            team_id: team.id,
            player_id: playerId,
            last_goal_id: lastGoal?.id,
          }),
        "Gol anotado",
      );

    return team.is_club ? (
      <ScorerDialog
        teamName={team.full_name}
        players={players}
        disabled={isPending}
        className={BIG_BUTTON}
        onChoose={add}
      />
    ) : (
      <ConfirmButton
        variant="outline"
        className={BIG_BUTTON}
        disabled={isPending}
        title={`¿Gol de ${team.full_name}?`}
        description="Se anota el gol y se avisa a los aficionados."
        confirmLabel="Anotar el gol"
        onConfirm={() => add()}
      >
        Gol de {team.full_name}
      </ConfirmButton>
    );
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div className="grid grid-cols-2 gap-3 text-center">
        <TeamScore team={match.home_team} goals={live.home_goals} />
        <TeamScore team={match.away_team} goals={live.away_goals} />
      </div>
      {isOffline && (
        <p role="status" className="text-center text-muted-foreground">
          Sin conexión con el marcador. Reintentando…
        </p>
      )}

      {(live.status === "scheduled" || live.status === "postponed") && (
        <ConfirmButton
          className={BIG_BUTTON}
          disabled={isPending}
          title="¿Empieza el partido?"
          description="El marcador se pone en directo, 0 a 0, y se avisa a los aficionados."
          confirmLabel="Empezar"
          onConfirm={() => run(() => startMatch(match.id), "Partido en directo")}
        >
          Empezar partido
        </ConfirmButton>
      )}

      {live.status === "in_progress" && (
        <>
          <div className="grid gap-3">
            {goalButton(match.home_team)}
            {goalButton(match.away_team)}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ConfirmButton
              variant="outline"
              className="h-12 whitespace-normal"
              disabled={isPending || !lastGoal}
              title="¿Quitar el último gol?"
              description={
                lastGoal
                  ? `Se quita el gol de ${goalTeam(lastGoal, match).full_name} y se avisa del marcador corregido.`
                  : ""
              }
              confirmLabel="Quitar el gol"
              onConfirm={() =>
                lastGoal && run(() => undoGoal(match.id, lastGoal.id), "Gol quitado")
              }
            >
              Quitar último gol
            </ConfirmButton>
            <ConfirmButton
              variant="destructive"
              className="h-12 whitespace-normal"
              disabled={isPending}
              title="¿Ha terminado el partido?"
              description={`Resultado final: ${live.home_goals} - ${live.away_goals}. Se avisa a los aficionados.`}
              confirmLabel="Terminar"
              onConfirm={() => run(() => finishMatch(match.id), "Partido terminado")}
            >
              Terminar partido
            </ConfirmButton>
          </div>
        </>
      )}

      {live.status === "completed" && (
        <p className="text-center">
          El partido ha terminado. Si el resultado no es correcto, edítalo en la lista de partidos.
        </p>
      )}
      {live.status === "cancelled" && (
        <p className="text-center">El partido está cancelado. Cambia su estado para empezarlo.</p>
      )}

      {live.status !== "completed" && live.status !== "cancelled" && (
        <>
          <section className="space-y-3">
            <h2 className="font-semibold">Cámaras</h2>
            <CameraList
              cameras={live.cameras}
              disabled={isPending}
              onClose={(camera) => run(() => closeCamera(camera.id), "Cámara cortada")}
            />
          </section>
          <section className="space-y-3">
            <h2 className="font-semibold">Chat</h2>
            <ChatModeration match={match} status={live.status} disabled={isPending} run={run} />
          </section>
        </>
      )}

      <GoalList goals={live.goals} match={match} />
    </div>
  );
}

function TeamScore({ team, goals }: { team: TeamShort; goals: number }) {
  return (
    <p className="flex flex-col justify-between gap-2 rounded-lg border p-3">
      <span className="font-semibold break-words">{team.full_name}</span>
      <strong className="display text-7xl">{goals}</strong>
    </p>
  );
}
