import type { Metadata } from "next";

import { AdminPage } from "@/features/admin/components/admin-page";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { parseListParams } from "@/features/admin/list-params";
import { getSeasonOptions, getTeamOptions } from "@/features/admin/options";
import { deleteTeamStats } from "@/features/team-stats/actions";
import { teamStatsResource, teamStatsSorting } from "@/features/team-stats/resource";
import { TeamStatsDialog } from "@/features/team-stats/team-stats-dialog";
import { seasonLabel } from "@/lib/labels";
import type { TeamStats } from "@/types/api";

export const metadata: Metadata = { title: "Clasificación" };

type Props = PageProps<"/admin/team-stats">;

const columns: Column<TeamStats>[] = [
  { header: "Puesto", sortKey: "rank", cell: (stats) => stats.rank },
  { header: "Equipo", sortKey: "team_name", cell: (stats) => stats.team?.full_name ?? "—" },
  {
    header: "Temporada",
    sortKey: "season",
    cell: (stats) => (stats.season ? seasonLabel(stats.season.year) : "—"),
  },
  { header: "Puntos", sortKey: "points", cell: (stats) => stats.points },
  { header: "Victorias", sortKey: "wins", cell: (stats) => stats.wins },
  { header: "Empates", sortKey: "draws", cell: (stats) => stats.draws },
  { header: "Derrotas", sortKey: "losses", cell: (stats) => stats.losses },
  { header: "A favor", sortKey: "goals_for", cell: (stats) => stats.goals_for },
  { header: "En contra", sortKey: "goals_against", cell: (stats) => stats.goals_against },
];

export default function TeamStatsPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Clasificación"
      description="Resultados de cada equipo por temporada."
      actions={<CreateTeamStats />}
    >
      <TeamStatsTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function getFormOptions() {
  const [teams, seasons] = await Promise.all([getTeamOptions(), getSeasonOptions()]);
  return { teams, seasons };
}

async function CreateTeamStats() {
  return <TeamStatsDialog {...await getFormOptions()} />;
}

async function TeamStatsTable({ searchParams }: Pick<Props, "searchParams">) {
  const params = parseListParams(await searchParams, teamStatsSorting);
  const [data, options] = await Promise.all([teamStatsResource.list(params), getFormOptions()]);

  return (
    <DataTable
      caption="Clasificación"
      columns={columns}
      data={data}
      params={params}
      rowActions={(stats) => (
        <>
          <TeamStatsDialog stats={stats} {...options} />
          <DeleteDialog
            id={stats.id}
            label={`la clasificación de ${stats.team?.full_name ?? "este equipo"}`}
            action={deleteTeamStats}
          />
        </>
      )}
    />
  );
}
