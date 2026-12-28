import { CalendarIcon, CalendarOffIcon, MapPinIcon } from "lucide-react";
import Image from "next/image";

import { LoadError } from "@/components/shared/load-error";
import { Notice } from "@/components/shared/notice";
import { tryLoad } from "@/lib/api/try-load";
import { formatDateTime } from "@/lib/dates";
import type { TeamShort } from "@/types/api";

import { hasScore, pickFeaturedMatch } from "./featured-match";
import { MatchStatusBadge } from "./match-status-badge";
import { getClubMatches } from "./queries";

export async function FeaturedMatchCard() {
  const result = await tryLoad(getClubMatches);
  if (!result.ok) return <LoadError />;

  const match = pickFeaturedMatch(result.data, new Date());
  if (!match) {
    return (
      <Notice
        icon={CalendarOffIcon}
        title="No hay partidos programados"
        description="Aquí aparecerá el próximo partido en cuanto tenga fecha."
      />
    );
  }

  return (
    <article className="overflow-hidden rounded-xl border shadow-lg">
      <header className="flex items-center justify-between bg-linear-to-r from-brand-deep to-brand px-4 py-3 text-white sm:px-6">
        <h2 className="text-lg font-semibold sm:text-xl">
          {match.status === "in_progress" ? "Partido en juego" : "Próximo partido"}
        </h2>
        <Image src="/images/league-shield.png" alt="" width={43} height={48} />
      </header>
      <div className="space-y-6 p-4 sm:p-6">
        <div className="grid grid-cols-3 items-center gap-4 text-center">
          <TeamName team={match.home_team} />
          <div className="space-y-2">
            <p className="text-3xl font-bold text-primary sm:text-4xl">
              {hasScore(match) ? `${match.home_goals} : ${match.away_goals}` : "vs."}
            </p>
            <MatchStatusBadge status={match.status} />
          </div>
          <TeamName team={match.away_team} />
        </div>
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <p className="flex items-center gap-2">
            <MapPinIcon className="size-4" />
            {match.location}
          </p>
          <time dateTime={match.kickoff} className="flex items-center gap-2">
            <CalendarIcon className="size-4" />
            {formatDateTime(match.kickoff)}
          </time>
        </div>
      </div>
    </article>
  );
}

function TeamName({ team }: { team: TeamShort }) {
  return (
    <div>
      <p className="text-2xl font-extrabold tracking-tight text-primary uppercase sm:text-4xl">
        {team.short_name}
      </p>
      <p className="mt-1 text-sm text-muted-foreground sm:text-base">{team.full_name}</p>
    </div>
  );
}
