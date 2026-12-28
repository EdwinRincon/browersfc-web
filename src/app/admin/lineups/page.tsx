import type { Metadata } from "next";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { AdminGate } from "@/features/admin/components/admin-gate";
import { AdminPage } from "@/features/admin/components/admin-page";
import { YesNoBadge } from "@/features/admin/components/cells";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { parseListParams } from "@/features/admin/list-params";
import { deleteLineup } from "@/features/lineups/actions";
import { LineupBuilder } from "@/features/lineups/lineup-builder";
import { MatchSelect } from "@/features/lineups/match-select";
import { getMatchLineup, lineupsResource, lineupsSorting } from "@/features/lineups/resource";
import { matchLabel } from "@/features/matches/label";
import { matchesResource } from "@/features/matches/resource";
import { playersResource } from "@/features/players/resource";
import { formatDateTime } from "@/lib/dates";
import { POSITION_LABELS } from "@/lib/labels";
import type { Lineup, MatchStatus } from "@/types/api";

export const metadata: Metadata = { title: "Alineaciones" };

type Props = PageProps<"/admin/lineups">;

const EDITABLE_STATUSES: readonly MatchStatus[] = ["scheduled", "in_progress"];

const columns: Column<Lineup>[] = [
  { header: "Partido", sortKey: "match_date", cell: (row) => formatDateTime(row.match.kickoff) },
  { header: "Lugar", cell: (row) => row.match.location },
  { header: "Jugador", sortKey: "player_name", cell: (row) => row.player.nick_name },
  { header: "Posición", sortKey: "position", cell: (row) => POSITION_LABELS[row.position] },
  { header: "Titular", sortKey: "starting", cell: (row) => <YesNoBadge value={row.starting} /> },
];

export default function LineupsPage({ searchParams }: Props) {
  return (
    <div className="space-y-10">
      <AdminPage
        title="Alineaciones"
        description="Elige un partido programado o en juego y coloca a los jugadores."
      >
        <LineupEditor searchParams={searchParams} />
      </AdminPage>
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <AdminGate>
          <LineupsTable searchParams={searchParams} />
        </AdminGate>
      </Suspense>
    </div>
  );
}

async function LineupEditor({ searchParams }: Pick<Props, "searchParams">) {
  const { match: selectedId } = await searchParams;
  const matches = await matchesResource.listAll({ sort: "kickoff", order: "desc" });
  const editable = matches.filter((match) => EDITABLE_STATUSES.includes(match.status));
  const selected = editable.find((match) => String(match.id) === selectedId);

  return (
    <div className="space-y-6">
      <MatchSelect
        key={selected?.id}
        selected={selected && String(selected.id)}
        matches={editable.map((match) => ({
          value: String(match.id),
          label: `${matchLabel(match)} · ${formatDateTime(match.kickoff)}`,
        }))}
      />
      {selected && <SelectedLineup matchId={selected.id} />}
    </div>
  );
}

async function SelectedLineup({ matchId }: { matchId: number }) {
  const [savedLineup, players] = await Promise.all([
    getMatchLineup(matchId),
    playersResource.listAll({ sort: "nick_name", order: "asc" }),
  ]);

  return (
    <LineupBuilder
      key={matchId}
      matchId={matchId}
      savedLineup={savedLineup}
      players={players.map(({ id, nick_name, position }) => ({ id, nick_name, position }))}
    />
  );
}

async function LineupsTable({ searchParams }: Pick<Props, "searchParams">) {
  const params = parseListParams(await searchParams, lineupsSorting);
  const data = await lineupsResource.list(params);

  return (
    <DataTable
      caption="Jugadores alineados"
      columns={columns}
      data={data}
      params={params}
      rowActions={(row) => (
        <DeleteDialog
          id={row.id}
          label={`a ${row.player.nick_name} de la alineación`}
          action={deleteLineup}
        />
      )}
    />
  );
}
