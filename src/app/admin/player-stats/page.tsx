import type { Metadata } from "next";

import { AdminPage } from "@/features/admin/components/admin-page";
import { YesNoBadge } from "@/features/admin/components/cells";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { parseListParams } from "@/features/admin/list-params";
import {
  getMatchOptions,
  getPlayerOptions,
  getSeasonOptions,
  getTeamOptions,
} from "@/features/admin/options";
import { deletePlayerStat } from "@/features/player-stats/actions";
import { PlayerStatDialog } from "@/features/player-stats/player-stat-dialog";
import { playerStatsResource, playerStatsSorting } from "@/features/player-stats/resource";
import { formatDate } from "@/lib/dates";
import type { PlayerStat } from "@/types/api";

export const metadata: Metadata = { title: "Estadísticas de jugadores" };

type Props = PageProps<"/admin/player-stats">;

const columns: Column<PlayerStat>[] = [
  { header: "Jugador", sortKey: "player_name", cell: (stat) => stat.player.nick_name || "—" },
  { header: "Partido", cell: (stat) => formatDate(stat.match.kickoff) },
  { header: "Minutos", cell: (stat) => stat.minutes_played },
  { header: "Goles", sortKey: "goals", cell: (stat) => stat.goals },
  { header: "Asistencias", sortKey: "assists", cell: (stat) => stat.assists },
  { header: "Paradas", sortKey: "saves", cell: (stat) => stat.saves },
  { header: "Amarillas", cell: (stat) => stat.yellow_cards },
  { header: "Rojas", cell: (stat) => stat.red_cards },
  { header: "Valoración", cell: (stat) => stat.rating },
  { header: "MVP", cell: (stat) => <YesNoBadge value={stat.is_mvp} /> },
];

export default function PlayerStatsPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Estadísticas de jugadores"
      description="Rendimiento de cada jugador por partido."
      actions={<CreatePlayerStat />}
    >
      <PlayerStatsTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function getFormOptions() {
  const [players, matches, seasons, teams] = await Promise.all([
    getPlayerOptions(),
    getMatchOptions(),
    getSeasonOptions(),
    getTeamOptions(),
  ]);
  return { players, matches, seasons, teams };
}

async function CreatePlayerStat() {
  return <PlayerStatDialog {...await getFormOptions()} />;
}

async function PlayerStatsTable({ searchParams }: Pick<Props, "searchParams">) {
  const params = parseListParams(await searchParams, playerStatsSorting);
  const [data, options] = await Promise.all([playerStatsResource.list(params), getFormOptions()]);

  return (
    <DataTable
      caption="Estadísticas de jugadores"
      columns={columns}
      data={data}
      params={params}
      rowActions={(stat) => (
        <>
          <PlayerStatDialog stat={stat} {...options} />
          <DeleteDialog
            id={stat.id}
            label={`las estadísticas de ${stat.player.nick_name || "este jugador"}`}
            action={deletePlayerStat}
          />
        </>
      )}
    />
  );
}
