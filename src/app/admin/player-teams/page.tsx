import type { Metadata } from "next";

import { AdminPage } from "@/features/admin/components/admin-page";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { parseListParams } from "@/features/admin/list-params";
import { getPlayerOptions, getSeasonOptions, getTeamOptions } from "@/features/admin/options";
import { deletePlayerTeam } from "@/features/player-teams/actions";
import { PlayerTeamDialog } from "@/features/player-teams/player-team-dialog";
import { playerTeamsResource, playerTeamsSorting } from "@/features/player-teams/resource";
import { formatDate } from "@/lib/dates";
import { seasonLabel } from "@/lib/labels";
import type { PlayerTeam } from "@/types/api";

export const metadata: Metadata = { title: "Jugadores por equipo" };

type Props = PageProps<"/admin/player-teams">;

const columns: Column<PlayerTeam>[] = [
  { header: "Jugador", sortKey: "player_name", cell: (row) => row.player.nick_name },
  { header: "Equipo", sortKey: "team_name", cell: (row) => row.team.full_name },
  { header: "Temporada", cell: (row) => seasonLabel(row.season.year) },
  { header: "Desde", sortKey: "start_date", cell: (row) => formatDate(row.start_date) },
  {
    header: "Hasta",
    sortKey: "end_date",
    cell: (row) => (row.end_date ? formatDate(row.end_date) : "Actualidad"),
  },
];

export default function PlayerTeamsPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Jugadores por equipo"
      description="Asigna jugadores a los equipos de cada temporada."
      actions={<CreatePlayerTeam />}
    >
      <PlayerTeamsTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function getFormOptions() {
  const [players, teams, seasons] = await Promise.all([
    getPlayerOptions(),
    getTeamOptions(),
    getSeasonOptions(),
  ]);
  return { players, teams, seasons };
}

async function CreatePlayerTeam() {
  return <PlayerTeamDialog {...await getFormOptions()} />;
}

async function PlayerTeamsTable({ searchParams }: Pick<Props, "searchParams">) {
  const params = parseListParams(await searchParams, playerTeamsSorting);
  const [data, options] = await Promise.all([playerTeamsResource.list(params), getFormOptions()]);

  return (
    <DataTable
      caption="Jugadores por equipo"
      columns={columns}
      data={data}
      params={params}
      rowActions={(row) => (
        <>
          <PlayerTeamDialog playerTeam={row} {...options} />
          <DeleteDialog
            id={row.id}
            label={`la asignación de ${row.player.nick_name}`}
            action={deletePlayerTeam}
          />
        </>
      )}
    />
  );
}
