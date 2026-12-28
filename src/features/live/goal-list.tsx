import { formatTime } from "@/lib/dates";
import type { Goal, Match } from "@/types/api";

import { goalTeam } from "./goal";

interface GoalListProps {
  goals: Goal[];
  match: Pick<Match, "home_team" | "away_team">;
}

/** Goals of a match, the last one first. */
export function GoalList({ goals, match }: GoalListProps) {
  if (goals.length === 0) return null;

  return (
    <ol aria-label="Goles" className="mx-auto w-full max-w-3xl divide-y">
      {goals.toReversed().map((goal) => (
        <li key={goal.id} className="flex items-baseline gap-4 px-4 py-3">
          <time dateTime={goal.scored_at} className="text-muted-foreground tabular-nums">
            {formatTime(goal.scored_at)}
          </time>
          <span>
            <strong>Gol de {goalTeam(goal, match).full_name}</strong>
            {goal.player && ` · ${goal.player.nick_name}`}
          </span>
        </li>
      ))}
    </ol>
  );
}
