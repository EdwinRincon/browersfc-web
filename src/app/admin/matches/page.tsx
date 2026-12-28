import { ClipboardListIcon, RadioIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AdminPage } from "@/features/admin/components/admin-page";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { ListFilters } from "@/features/admin/components/list-filters";
import {
  getSeasonAndTeamFilter,
  getSeasonAndTeamOptions,
  getSeasonFilter,
} from "@/features/admin/filters";
import { parseListParams } from "@/features/admin/list-params";
import { deleteMatch } from "@/features/matches/actions";
import { hasScore } from "@/features/matches/schedule";
import { isClubMatch, matchLabel } from "@/features/matches/label";
import { MatchDialog } from "@/features/matches/match-dialog";
import { MatchStatusBadge } from "@/features/matches/match-status-badge";
import { matchesResource, matchesSorting } from "@/features/matches/resource";
import { formatDateTime } from "@/lib/dates";
import type { Match } from "@/types/api";

export const metadata: Metadata = { title: "Partidos" };

type Props = PageProps<"/admin/matches">;

const columns: Column<Match>[] = [
  { header: "Fecha", sortKey: "kickoff", cell: (match) => formatDateTime(match.kickoff) },
  { header: "Local", sortKey: "home_team", cell: (match) => match.home_team.full_name },
  {
    header: "Resultado",
    cell: (match) => (hasScore(match) ? `${match.home_goals} - ${match.away_goals}` : "—"),
  },
  { header: "Visitante", sortKey: "away_team", cell: (match) => match.away_team.full_name },
  {
    header: "Estado",
    sortKey: "status",
    cell: (match) => <MatchStatusBadge status={match.status} />,
  },
  { header: "Lugar", sortKey: "location", cell: (match) => match.location || "—" },
];

export default function MatchesPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Partidos"
      description="Programa partidos y anota sus resultados. En los nuestros puedes poner además la alineación."
      actions={<CreateMatch searchParams={searchParams} />}
    >
      <MatchesTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function CreateMatch({ searchParams }: Pick<Props, "searchParams">) {
  const [{ season }, options] = await Promise.all([
    getSeasonFilter(searchParams),
    getSeasonAndTeamOptions(),
  ]);
  return <MatchDialog defaultSeason={season} {...options} />;
}

async function MatchesTable({ searchParams }: Pick<Props, "searchParams">) {
  const [filters, options] = await Promise.all([
    getSeasonAndTeamFilter(searchParams),
    getSeasonAndTeamOptions(),
  ]);
  const params = { ...parseListParams(await searchParams, matchesSorting), filters };
  const data = await matchesResource.list(params);

  return (
    <div className="space-y-4">
      <ListFilters filters={filters} {...options} />
      <DataTable
        caption="Partidos"
        columns={columns}
        data={data}
        params={params}
        rowActions={(match) => (
          <>
            {isClubMatch(match) && (
              <>
                <Link
                  href={`/admin/matches/${match.id}/live`}
                  aria-label={`Directo de ${matchLabel(match)}`}
                  className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
                >
                  <RadioIcon />
                </Link>
                <Link
                  href={`/admin/matches/${match.id}`}
                  aria-label={`Alineación y datos de ${matchLabel(match)}`}
                  className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
                >
                  <ClipboardListIcon />
                </Link>
              </>
            )}
            <MatchDialog match={match} {...options} />
            <DeleteDialog
              id={match.id}
              label={`el partido ${matchLabel(match)}`}
              action={deleteMatch}
            />
          </>
        )}
      />
    </div>
  );
}
