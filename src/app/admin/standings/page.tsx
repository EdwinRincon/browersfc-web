import type { Metadata } from "next";

import { AdminPage } from "@/features/admin/components/admin-page";
import { ListFilters } from "@/features/admin/components/list-filters";
import { NoSeasonNotice } from "@/features/admin/components/no-season-notice";
import { getSeasonFilter } from "@/features/admin/filters";
import { getSeasonOptions } from "@/features/admin/options";
import { getStandings } from "@/features/standings/queries";
import { StandingsTable } from "@/features/standings/standings-table";

export const metadata: Metadata = { title: "Clasificación" };

type Props = PageProps<"/admin/standings">;

export default function StandingsPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Clasificación"
      description="Se calcula sola con los partidos finalizados: puntos, diferencia de goles y goles a favor. Para que sea la real, anota también los resultados de los demás equipos."
    >
      <Standings searchParams={searchParams} />
    </AdminPage>
  );
}

async function Standings({ searchParams }: Pick<Props, "searchParams">) {
  const [filters, seasons] = await Promise.all([getSeasonFilter(searchParams), getSeasonOptions()]);
  if (!filters.season) return <NoSeasonNotice />;

  return (
    <div className="space-y-4">
      <ListFilters filters={filters} seasons={seasons} />
      <StandingsTable standings={await getStandings(filters.season)} />
    </div>
  );
}
