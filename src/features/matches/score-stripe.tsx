import { formatDateTime } from "@/lib/dates";
import { MATCH_STATUS_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { Match, TeamShort } from "@/types/api";

import { hasScore } from "./schedule";

/** A match as the white and black stripe on the chest of the shirt. */
export function ScoreStripe({ match }: { match: Match }) {
  const { status, home_team, away_team, home_goals, away_goals } = match;
  const withScore = hasScore(match);
  const isLive = status === "in_progress";

  return (
    <section aria-label={`${MATCH_STATUS_LABELS[status]}, ${formatDateTime(match.kickoff)}`}>
      {isLive && (
        <>
          <p className="bg-live px-4 py-2 text-center font-bold text-white">En directo</p>
          <p role="status" className="sr-only">
            {`${home_team.full_name} ${home_goals}, ${away_team.full_name} ${away_goals}`}
          </p>
        </>
      )}
      <div className="grid grid-cols-2 display">
        <Side team={home_team} goals={withScore ? home_goals : null} />
        <Side team={away_team} goals={withScore ? away_goals : null} isAway />
      </div>
    </section>
  );
}

interface SideProps {
  team: TeamShort;
  goals: number | null;
  isAway?: boolean;
}

function Side({ team, goals, isAway }: SideProps) {
  return (
    <p
      className={cn(
        "flex min-h-20 items-center gap-3 px-3 py-3 sm:min-h-28 sm:gap-7 sm:px-7",
        isAway
          ? "flex-row-reverse justify-end bg-foreground text-white"
          : "justify-end bg-white text-right text-foreground",
      )}
    >
      <span className="min-w-0 text-[clamp(1.375rem,3.4vw,2.75rem)] break-words">
        {team.full_name}
      </span>
      {goals !== null && (
        <span className="text-[clamp(3.5rem,8vw,6.5rem)] leading-[0.85]">{goals}</span>
      )}
    </p>
  );
}
