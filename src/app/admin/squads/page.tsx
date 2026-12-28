import type { Metadata } from "next";

import { AdminPage } from "@/features/admin/components/admin-page";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { ListFilters } from "@/features/admin/components/list-filters";
import { getSeasonAndTeamFilter, getSeasonAndTeamOptions } from "@/features/admin/filters";
import { parseListParams } from "@/features/admin/list-params";
import { getPlayerOptions } from "@/features/admin/options";
import { deleteSquadPlace } from "@/features/squads/actions";
import { squadsResource, squadsSorting } from "@/features/squads/resource";
import { AddToSquadDialog, SquadNumberDialog } from "@/features/squads/squad-place-dialog";
import { POSITION_LABELS } from "@/lib/labels";
import type { PlayerTeam } from "@/types/api";

export const metadata: Metadata = { title: "Plantillas" };

type Props = PageProps<"/admin/squads">;

const columns: Column<PlayerTeam>[] = [
  { header: "Dorsal", sortKey: "squad_number", cell: (place) => place.squad_number ?? "—" },
  { header: "Jugador", sortKey: "player_name", cell: (place) => place.player.nick_name },
  { header: "Posición", cell: (place) => POSITION_LABELS[place.player.position] },
  { header: "Equipo", sortKey: "team_name", cell: (place) => place.team.full_name },
];

export default function SquadsPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Plantillas"
      description="Qué jugadores tiene cada equipo en cada temporada, y con qué dorsal."
      actions={<AddToSquad searchParams={searchParams} />}
    >
      <SquadsTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function AddToSquad({ searchParams }: Pick<Props, "searchParams">) {
  const [filters, options, players] = await Promise.all([
    getSeasonAndTeamFilter(searchParams),
    getSeasonAndTeamOptions(),
    getPlayerOptions(),
  ]);
  return <AddToSquadDialog filters={filters} players={players} {...options} />;
}

async function SquadsTable({ searchParams }: Pick<Props, "searchParams">) {
  const [filters, options] = await Promise.all([
    getSeasonAndTeamFilter(searchParams),
    getSeasonAndTeamOptions(),
  ]);
  const params = { ...parseListParams(await searchParams, squadsSorting), filters };
  const data = await squadsResource.list(params);

  return (
    <div className="space-y-4">
      <ListFilters filters={filters} {...options} />
      <DataTable
        caption="Plantillas"
        columns={columns}
        data={data}
        params={params}
        rowActions={(place) => (
          <>
            <SquadNumberDialog place={place} />
            <DeleteDialog
              id={place.id}
              label={`a ${place.player.nick_name} de la plantilla`}
              action={deleteSquadPlace}
            />
          </>
        )}
      />
    </div>
  );
}
