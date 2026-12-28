import { ClipboardListIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import { AdminPage } from "@/features/admin/components/admin-page";
import { getMatch, getMatchGoals, getMatchPlayers } from "@/features/lineups/queries";
import { LivePanel } from "@/features/live/live-panel";
import { isClubMatch } from "@/features/matches/label";
import { parseRouteId } from "@/lib/route-id";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Partido en directo" };

type Props = PageProps<"/admin/matches/[id]/live">;

export default function LiveMatchPage({ params }: Props) {
  return (
    <AdminPage
      title="Partido en directo"
      description="Lo que anotes aquí aparece al momento en la web y en los avisos."
      actions={<LineupLink params={params} />}
    >
      <Panel params={params} />
    </AdminPage>
  );
}

async function LineupLink({ params }: Pick<Props, "params">) {
  const id = parseRouteId((await params).id);
  if (id === null) return null;
  return (
    <Link href={`/admin/matches/${id}`} className={cn(buttonVariants({ variant: "outline" }))}>
      <ClipboardListIcon data-icon="inline-start" />
      Alineación
    </Link>
  );
}

async function Panel({ params }: Pick<Props, "params">) {
  const id = parseRouteId((await params).id);
  const match = id === null ? null : await getMatch(id);
  if (!match || !isClubMatch(match)) notFound();

  const [goals, players] = await Promise.all([getMatchGoals(match.id), getMatchPlayers(match.id)]);
  return <LivePanel match={match} goals={goals} players={players.map(({ player }) => player)} />;
}
