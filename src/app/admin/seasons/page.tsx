import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { AdminPage } from "@/features/admin/components/admin-page";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { parseListParams } from "@/features/admin/list-params";
import { deleteSeason } from "@/features/seasons/actions";
import { seasonsResource, seasonsSorting } from "@/features/seasons/resource";
import { SeasonDialog } from "@/features/seasons/season-dialog";
import { SetCurrentButton } from "@/features/seasons/set-current-button";
import { formatDate } from "@/lib/dates";
import { seasonLabel } from "@/lib/labels";
import type { Season } from "@/types/api";

export const metadata: Metadata = { title: "Temporadas" };

type Props = PageProps<"/admin/seasons">;

const columns: Column<Season>[] = [
  { header: "Temporada", sortKey: "year", cell: (season) => seasonLabel(season.year) },
  { header: "Inicio", sortKey: "start_date", cell: (season) => formatDate(season.start_date) },
  { header: "Fin", sortKey: "end_date", cell: (season) => formatDate(season.end_date) },
  {
    header: "Actual",
    sortKey: "is_current",
    cell: (season) =>
      season.is_current ? <Badge>Actual</Badge> : <SetCurrentButton seasonId={season.id} />,
  },
];

export default function SeasonsPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Temporadas"
      description="Gestiona las temporadas de la liga."
      actions={<SeasonDialog />}
    >
      <SeasonsTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function SeasonsTable({ searchParams }: Pick<Props, "searchParams">) {
  const params = parseListParams(await searchParams, seasonsSorting);
  const data = await seasonsResource.list(params);

  return (
    <DataTable
      caption="Temporadas"
      columns={columns}
      data={data}
      params={params}
      rowActions={(season) => (
        <>
          <SeasonDialog season={season} />
          <DeleteDialog
            id={season.id}
            label={`la temporada ${seasonLabel(season.year)}`}
            action={deleteSeason}
          />
        </>
      )}
    />
  );
}
