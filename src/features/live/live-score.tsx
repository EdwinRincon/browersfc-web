"use client";

import { ScoreStripe } from "@/features/matches/score-stripe";
import type { LiveMatch, Match } from "@/types/api";

import { useLiveMatch } from "./use-live-match";

/** Score of a match, which changes by itself while it is played. */
export function LiveScore({ match }: { match: Match }) {
  return <Score match={match} {...useLiveMatch(match)} />;
}

interface ScoreProps {
  match: Match;
  live: LiveMatch;
  isOffline: boolean;
}

export function Score({ match, live, isOffline }: ScoreProps) {
  const { status, home_goals, away_goals } = live;

  return (
    <>
      <ScoreStripe match={{ ...match, status, home_goals, away_goals }} />
      {isOffline && (
        <p role="status" className="bg-secondary px-4 py-2 text-center text-foreground">
          Sin conexión con el marcador. Reintentando…
        </p>
      )}
    </>
  );
}
