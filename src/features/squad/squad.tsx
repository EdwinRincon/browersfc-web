import { UsersIcon } from "lucide-react";
import Link from "next/link";

import { LoadError } from "@/components/shared/load-error";
import { Notice } from "@/components/shared/notice";
import { tryLoad } from "@/lib/api/try-load";
import { POSITION_LABELS } from "@/lib/labels";
import type { PlayerSeasonStats } from "@/types/api";

import { getSquad } from "./queries";

export async function Squad() {
  const result = await tryLoad(getSquad);
  if (!result.ok) return <LoadError />;
  if (result.data.length === 0) {
    return (
      <Notice
        icon={UsersIcon}
        title="Todavía no hay jugadores"
        description="La plantilla se publicará próximamente."
      />
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
      {result.data.map((stats) => (
        <li key={stats.player.id}>
          <PlayerCard stats={stats} />
        </li>
      ))}
    </ul>
  );
}

function PlayerCard({ stats }: { stats: PlayerSeasonStats }) {
  const { player } = stats;

  return (
    <Link
      href={`/player/${player.id}`}
      className="flex h-full flex-col items-center gap-3 rounded-xl bg-linear-to-br from-brand-deep to-brand p-6 text-center text-white shadow-md transition-transform outline-none hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring"
    >
      <span className="mt-4 text-7xl leading-none font-extrabold">{stats.squad_number ?? "–"}</span>
      <h3 className="text-xl font-bold">{player.nick_name}</h3>
      <p className="text-sm text-white/80">{POSITION_LABELS[player.position]}</p>
      <dl className="mt-auto flex gap-4 text-sm [&_dd]:font-semibold [&_dt]:text-xs [&_dt]:text-white/70">
        <div>
          <dt>Val.</dt>
          <dd>{stats.rating ?? "–"}</dd>
        </div>
        <div>
          <dt>Goles</dt>
          <dd>{stats.goals}</dd>
        </div>
        {player.position === "por" ? (
          <div>
            <dt>Paradas</dt>
            <dd>{stats.saves}</dd>
          </div>
        ) : (
          <div>
            <dt>Asist.</dt>
            <dd>{stats.assists}</dd>
          </div>
        )}
      </dl>
    </Link>
  );
}
