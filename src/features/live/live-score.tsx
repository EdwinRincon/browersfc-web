"use client";

import { ScoreStripe } from "@/features/matches/score-stripe";
import type { Goal, Match } from "@/types/api";

import { GoalList } from "./goal-list";
import { useLiveMatch } from "./use-live-match";

interface LiveScoreProps {
  match: Match;
  /** Without them, only the score is shown. */
  goals?: Goal[];
}

/** Score of a match, which changes by itself while it is played. */
export function LiveScore({ match, goals }: LiveScoreProps) {
  const { live, isOffline } = useLiveMatch(match, goals);
  const current: Match = {
    ...match,
    status: live.status,
    home_goals: live.home_goals,
    away_goals: live.away_goals,
  };

  return (
    <>
      <ScoreStripe match={current} />
      {isOffline && (
        <p role="status" className="bg-secondary px-4 py-2 text-center text-foreground">
          Sin conexión con el marcador. Reintentando…
        </p>
      )}
      {goals && <GoalList goals={live.goals} match={match} />}
    </>
  );
}
