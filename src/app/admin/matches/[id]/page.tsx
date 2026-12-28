import { ArrowLeftIcon, RadioIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AdminPage } from "@/features/admin/components/admin-page";
import { MatchPlayersEditor } from "@/features/lineups/match-players-editor";
import { getMatch, getMatchPlayers, getSeasonSquad } from "@/features/lineups/queries";
import { hasScore } from "@/features/matches/schedule";
import { isClubMatch, matchLabel } from "@/features/matches/label";
import { MatchStatusBadge } from "@/features/matches/match-status-badge";
import { formatDateTime } from "@/lib/dates";
import { seasonLabel } from "@/lib/labels";
import { parseRouteId } from "@/lib/route-id";

export const metadata: Metadata = { title: "Alineación y datos del partido" };

type Props = PageProps<"/admin/matches/[id]">;

export default function MatchPage({ params }: Props) {
  return (
    <AdminPage
      title="Alineación y datos del partido"
      description="Coloca a los titulares y a los suplentes que jueguen. Cuando empiece el partido, anota lo que hace cada uno y elige al MVP."
      actions={
        <Link href="/admin/matches" className={cn(buttonVariants({ variant: "outline" }))}>
          <ArrowLeftIcon data-icon="inline-start" />
          Partidos
        </Link>
      }
    >
      <MatchEditor params={params} />
    </AdminPage>
  );
}

async function MatchEditor({ params }: Pick<Props, "params">) {
  const id = parseRouteId((await params).id);
  const match = id === null ? null : await getMatch(id);
  // The rivals have no players, so their matches have no lineup
  if (!match || !isClubMatch(match)) notFound();

  const [players, squad] = await Promise.all([
    getMatchPlayers(match.id),
    getSeasonSquad(match.season.id),
  ]);

  return (
    <div className="space-y-6">
      <p className="flex flex-wrap items-center gap-3">
        <strong className="text-lg">
          {matchLabel(match)}
          {hasScore(match) && ` · ${match.home_goals} - ${match.away_goals}`}
        </strong>
        <MatchStatusBadge status={match.status} />
        <span className="text-sm text-muted-foreground">
          {[formatDateTime(match.kickoff), match.location, seasonLabel(match.season.year)]
            .filter(Boolean)
            .join(" · ")}
        </span>
        <Link
          href={`/admin/matches/${match.id}/live`}
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          <RadioIcon data-icon="inline-start" />
          Directo
        </Link>
      </p>
      <MatchPlayersEditor
        // Another version of the match is another set of data to edit
        key={match.updated_at}
        matchId={match.id}
        updatedAt={match.updated_at}
        squad={squad}
        goals={match.home_team.is_club ? match.home_goals : match.away_goals}
        savedPlayers={players}
        savedMvp={match.mvp_player?.id}
        hasStarted={hasScore(match)}
      />
    </div>
  );
}
