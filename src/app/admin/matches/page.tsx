import type { Metadata } from "next";

import { AdminPage } from "@/features/admin/components/admin-page";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { parseListParams } from "@/features/admin/list-params";
import { getPlayerOptions, getSeasonOptions, getTeamOptions } from "@/features/admin/options";
import { deleteMatch } from "@/features/matches/actions";
import { matchLabel } from "@/features/matches/label";
import { MatchDialog } from "@/features/matches/match-dialog";
import { MatchStatusBadge } from "@/features/matches/match-status-badge";
import { matchesResource, matchesSorting } from "@/features/matches/resource";
import { formatDateTime } from "@/lib/dates";
import { seasonLabel } from "@/lib/labels";
import type { Match } from "@/types/api";

export const metadata: Metadata = { title: "Partidos" };

type Props = PageProps<"/admin/matches">;

const columns: Column<Match>[] = [
  { header: "Fecha", sortKey: "kickoff", cell: (match) => formatDateTime(match.kickoff) },
  { header: "Local", sortKey: "home_team", cell: (match) => match.home_team.full_name },
  { header: "Resultado", cell: (match) => `${match.home_goals} - ${match.away_goals}` },
  { header: "Visitante", sortKey: "away_team", cell: (match) => match.away_team.full_name },
  {
    header: "Estado",
    sortKey: "status",
    cell: (match) => <MatchStatusBadge status={match.status} />,
  },
  { header: "Lugar", sortKey: "location", cell: (match) => match.location },
  { header: "Temporada", sortKey: "season", cell: (match) => seasonLabel(match.season.year) },
];

export default function MatchesPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Partidos"
      description="Programa partidos y actualiza sus resultados."
      actions={<CreateMatch />}
    >
      <MatchesTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function getFormOptions() {
  const [teams, seasons, players] = await Promise.all([
    getTeamOptions(),
    getSeasonOptions(),
    getPlayerOptions(),
  ]);
  return { teams, seasons, players };
}

async function CreateMatch() {
  return <MatchDialog {...await getFormOptions()} />;
}

async function MatchesTable({ searchParams }: Pick<Props, "searchParams">) {
  const params = parseListParams(await searchParams, matchesSorting);
  const [data, options] = await Promise.all([matchesResource.list(params), getFormOptions()]);

  return (
    <DataTable
      caption="Partidos"
      columns={columns}
      data={data}
      params={params}
      rowActions={(match) => (
        <>
          <MatchDialog match={match} {...options} />
          <DeleteDialog
            id={match.id}
            label={`el partido ${matchLabel(match)}`}
            action={deleteMatch}
          />
        </>
      )}
    />
  );
}
