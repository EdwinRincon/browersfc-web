import { calendarParts, formatDateTime } from "@/lib/dates";
import { MATCH_STATUS_LABELS } from "@/lib/labels";
import type { Match } from "@/types/api";

import { hasScore, outcome, rivalName, venue } from "./schedule";

interface MatchRowsProps {
  matches: Match[];
  /** Shown when there are no matches. */
  empty: string;
}

export function MatchRows({ matches, empty }: MatchRowsProps) {
  if (matches.length === 0) return <p className="border-t py-5 text-muted-foreground">{empty}</p>;

  return (
    <ul>
      {matches.map((match) => (
        <MatchRow key={match.id} match={match} />
      ))}
    </ul>
  );
}

function MatchRow({ match }: { match: Match }) {
  const { day, month, time } = calendarParts(match.kickoff);

  return (
    <li className="flex items-center gap-5 border-t py-4">
      <time dateTime={match.kickoff} className="w-14 shrink-0 text-center display text-brand">
        <span className="sr-only">{formatDateTime(match.kickoff)}</span>
        <span aria-hidden className="block text-4xl leading-none">
          {day}
        </span>
        <span aria-hidden className="block text-lg leading-none">
          {month}
        </span>
      </time>
      <div className="min-w-0 grow">
        <p className="display text-2xl font-bold break-words">{rivalName(match)}</p>
        <p className="text-[15px] text-muted-foreground">{details(match)}</p>
      </div>
      <p className="shrink-0 display text-3xl whitespace-nowrap">
        {hasScore(match) ? (
          `${match.home_goals} – ${match.away_goals}`
        ) : match.status === "scheduled" ? (
          <span className="text-brand">{time}</span>
        ) : (
          <span className="text-xl text-destructive">{MATCH_STATUS_LABELS[match.status]}</span>
        )}
      </p>
    </li>
  );
}

function details(match: Match): string {
  if (match.status === "completed") {
    const mvp = match.mvp_player && `MVP: ${match.mvp_player.nick_name}`;
    return [outcome(match), mvp].filter(Boolean).join(" · ");
  }
  const text = [venue(match), match.location].filter(Boolean).join(", ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
