import type { Metadata } from "next";

import { Badge } from "@/components/ui/badge";
import { AdminPage } from "@/features/admin/components/admin-page";
import { ColorSwatch } from "@/features/admin/components/cells";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { parseListParams } from "@/features/admin/list-params";
import { deleteTeam } from "@/features/teams/actions";
import { teamsResource, teamsSorting } from "@/features/teams/resource";
import { TeamDialog } from "@/features/teams/team-dialog";
import type { Team } from "@/types/api";

export const metadata: Metadata = { title: "Equipos" };

type Props = PageProps<"/admin/teams">;

const columns: Column<Team>[] = [
  {
    header: "Nombre",
    sortKey: "full_name",
    cell: (team) => (
      <span className="inline-flex items-center gap-2">
        {team.full_name}
        {team.is_club && <Badge>Nuestro club</Badge>}
      </span>
    ),
  },
  { header: "Abreviatura", sortKey: "short_name", cell: (team) => team.short_name },
  { header: "Color principal", cell: (team) => <ColorSwatch color={team.primary_color} /> },
  { header: "Color secundario", cell: (team) => <ColorSwatch color={team.secondary_color} /> },
];

export default function TeamsPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Equipos"
      description="Gestiona los equipos de la liga."
      actions={<TeamDialog />}
    >
      <TeamsTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function TeamsTable({ searchParams }: Pick<Props, "searchParams">) {
  const params = parseListParams(await searchParams, teamsSorting);
  const data = await teamsResource.list(params);

  return (
    <DataTable
      caption="Equipos"
      columns={columns}
      data={data}
      params={params}
      rowActions={(team) => (
        <>
          <TeamDialog team={team} />
          <DeleteDialog id={team.id} label={`el equipo ${team.full_name}`} action={deleteTeam} />
        </>
      )}
    />
  );
}
