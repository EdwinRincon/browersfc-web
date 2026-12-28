import type { Metadata } from "next";

import { AdminPage } from "@/features/admin/components/admin-page";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { ListFilters } from "@/features/admin/components/list-filters";
import { NoSeasonNotice } from "@/features/admin/components/no-season-notice";
import { getSeasonAndTeamFilter, getSeasonAndTeamOptions } from "@/features/admin/filters";
import { parseListParams } from "@/features/admin/list-params";
import { getPlayerStats, playerStatsSorting } from "@/features/player-stats/resource";
import type { PlayerSeasonStats } from "@/types/api";

export const metadata: Metadata = { title: "Estadísticas" };

type Props = PageProps<"/admin/player-stats">;

const columns: Column<PlayerSeasonStats>[] = [
  { header: "Jugador", sortKey: "player", cell: (row) => row.player.nick_name },
  { header: "Equipo", sortKey: "team", cell: (row) => row.team.full_name },
  { header: "Partidos", sortKey: "matches", cell: (row) => row.matches },
  { header: "Minutos", sortKey: "minutes_played", cell: (row) => row.minutes_played },
  { header: "Goles", sortKey: "goals", cell: (row) => row.goals },
  { header: "Asistencias", sortKey: "assists", cell: (row) => row.assists },
  { header: "Paradas", sortKey: "saves", cell: (row) => row.saves },
  { header: "Amarillas", sortKey: "yellow_cards", cell: (row) => row.yellow_cards },
  { header: "Rojas", sortKey: "red_cards", cell: (row) => row.red_cards },
  { header: "MVP", sortKey: "mvp_count", cell: (row) => row.mvp_count },
  { header: "Valoración", sortKey: "rating", cell: (row) => row.rating ?? "—" },
];

export default function PlayerStatsPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Estadísticas"
      description="Se calculan solas con los datos que guardas en cada partido."
    >
      <PlayerStatsTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function PlayerStatsTable({ searchParams }: Pick<Props, "searchParams">) {
  const [filters, options] = await Promise.all([
    getSeasonAndTeamFilter(searchParams),
    getSeasonAndTeamOptions(),
  ]);
  if (!filters.season) return <NoSeasonNotice />;

  const params = { ...parseListParams(await searchParams, playerStatsSorting), filters };
  const data = await getPlayerStats(filters.season, params);

  return (
    <div className="space-y-4">
      <ListFilters filters={filters} {...options} />
      <DataTable
        caption="Estadísticas de los jugadores"
        columns={columns}
        data={data}
        params={params}
      />
    </div>
  );
}
