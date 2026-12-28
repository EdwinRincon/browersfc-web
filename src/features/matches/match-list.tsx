import { CalendarOffIcon, MapPinIcon, TrophyIcon } from "lucide-react";

import { LoadError } from "@/components/shared/load-error";
import { Notice } from "@/components/shared/notice";
import { Card, CardContent } from "@/components/ui/card";
import { tryLoad } from "@/lib/api/try-load";
import { formatDateTime } from "@/lib/dates";
import type { Match } from "@/types/api";

import { hasScore } from "./featured-match";
import { MatchStatusBadge } from "./match-status-badge";
import { getClubMatches } from "./queries";

export async function MatchList() {
  const result = await tryLoad(getClubMatches);
  if (!result.ok) return <LoadError />;
  if (result.data.length === 0) {
    return (
      <Notice
        icon={CalendarOffIcon}
        title="Todavía no hay partidos"
        description="Vuelve pronto para consultar el calendario."
      />
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {result.data.map((match) => (
        <li key={match.id}>
          <MatchCard match={match} />
        </li>
      ))}
    </ul>
  );
}

function MatchCard({ match }: { match: Match }) {
  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <time dateTime={match.kickoff}>{formatDateTime(match.kickoff)}</time>
          <MatchStatusBadge status={match.status} />
        </div>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 font-medium">
          <p className="text-right">{match.home_team.full_name}</p>
          <p className="text-xl font-bold text-primary">
            {hasScore(match) ? `${match.home_goals} - ${match.away_goals}` : "vs."}
          </p>
          <p>{match.away_team.full_name}</p>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {match.location && (
            <p className="flex items-center gap-1">
              <MapPinIcon className="size-3" />
              {match.location}
            </p>
          )}
          {match.mvp_player && (
            <p className="flex items-center gap-1">
              <TrophyIcon className="size-3" />
              MVP: {match.mvp_player.nick_name}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
