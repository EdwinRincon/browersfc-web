import type { Metadata } from "next";

import { AdminPage } from "@/features/admin/components/admin-page";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { ListFilters } from "@/features/admin/components/list-filters";
import { getSeasonFilter } from "@/features/admin/filters";
import { parseListParams } from "@/features/admin/list-params";
import { getPlayerOptions, getSeasonOptions } from "@/features/admin/options";
import { deleteSquadMember } from "@/features/squads/actions";
import { squadsResource, squadsSorting } from "@/features/squads/resource";
import { AddToSquadDialog, SquadNumberDialog } from "@/features/squads/squad-member-dialog";
import { POSITION_LABELS } from "@/lib/labels";
import type { SquadMember } from "@/types/api";

export const metadata: Metadata = { title: "Plantilla" };

type Props = PageProps<"/admin/squads">;

const columns: Column<SquadMember>[] = [
  { header: "Dorsal", sortKey: "squad_number", cell: (member) => member.squad_number ?? "—" },
  { header: "Jugador", sortKey: "player_name", cell: (member) => member.player.nick_name },
  { header: "Posición", cell: (member) => POSITION_LABELS[member.player.position] },
];

export default function SquadsPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Plantilla"
      description="Nuestros jugadores en cada temporada, y su dorsal."
      actions={<AddToSquad searchParams={searchParams} />}
    >
      <SquadsTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function AddToSquad({ searchParams }: Pick<Props, "searchParams">) {
  const [{ season }, seasons, players] = await Promise.all([
    getSeasonFilter(searchParams),
    getSeasonOptions(),
    getPlayerOptions(),
  ]);
  return <AddToSquadDialog defaultSeason={season} players={players} seasons={seasons} />;
}

async function SquadsTable({ searchParams }: Pick<Props, "searchParams">) {
  const [filters, seasons] = await Promise.all([getSeasonFilter(searchParams), getSeasonOptions()]);
  const params = { ...parseListParams(await searchParams, squadsSorting), filters };
  const data = await squadsResource.list(params);

  return (
    <div className="space-y-4">
      <ListFilters filters={filters} seasons={seasons} />
      <DataTable
        caption="Plantilla"
        columns={columns}
        data={data}
        params={params}
        rowActions={(member) => (
          <>
            <SquadNumberDialog member={member} />
            <DeleteDialog
              id={member.id}
              label={`a ${member.player.nick_name} de la plantilla`}
              action={deleteSquadMember}
            />
          </>
        )}
      />
    </div>
  );
}
