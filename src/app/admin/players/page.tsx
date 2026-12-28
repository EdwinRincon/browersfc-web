import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { AdminPage } from "@/features/admin/components/admin-page";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { parseListParams } from "@/features/admin/list-params";
import { deletePlayer } from "@/features/players/actions";
import { PlayerDialog } from "@/features/players/player-dialog";
import { playersResource, playersSorting } from "@/features/players/resource";
import { countryName, FOOT_LABELS, POSITION_LABELS } from "@/lib/labels";
import type { Player } from "@/types/api";

export const metadata: Metadata = { title: "Jugadores" };

type Props = PageProps<"/admin/players">;

const columns: Column<Player>[] = [
  { header: "Dorsal", sortKey: "squad_number", cell: (player) => player.squad_number },
  { header: "Apodo", sortKey: "nick_name", cell: (player) => player.nick_name },
  { header: "Posición", sortKey: "position", cell: (player) => POSITION_LABELS[player.position] },
  { header: "Edad", sortKey: "age", cell: (player) => player.age },
  { header: "País", cell: (player) => countryName(player.country_iso2) },
  { header: "Altura", sortKey: "height", cell: (player) => `${player.height} cm` },
  { header: "Pie", sortKey: "foot", cell: (player) => FOOT_LABELS[player.foot] },
  { header: "Valoración", sortKey: "rating", cell: (player) => player.rating },
  { header: "Partidos", sortKey: "matches", cell: (player) => player.matches },
  { header: "Goles", sortKey: "goals", cell: (player) => player.goals },
  { header: "Asistencias", sortKey: "assists", cell: (player) => player.assists },
  {
    header: "Estado",
    cell: (player) => (
      <Badge variant={player.injured ? "destructive" : "secondary"}>
        {player.injured ? "Lesionado" : "Disponible"}
      </Badge>
    ),
  },
];

export default function PlayersPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Jugadores"
      description="Gestiona los jugadores y sus datos."
      actions={<PlayerDialog />}
    >
      <PlayersTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function PlayersTable({ searchParams }: Pick<Props, "searchParams">) {
  const params = parseListParams(await searchParams, playersSorting);
  const data = await playersResource.list(params);

  return (
    <DataTable
      caption="Jugadores"
      columns={columns}
      data={data}
      params={params}
      rowActions={(player) => (
        <>
          <PlayerDialog player={player} />
          <DeleteDialog
            id={player.id}
            label={`al jugador ${player.nick_name}`}
            action={deletePlayer}
          />
        </>
      )}
    />
  );
}
