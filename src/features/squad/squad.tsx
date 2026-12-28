import { LockIcon, UsersIcon } from "lucide-react";
import Link from "next/link";

import { LoadError } from "@/components/shared/load-error";
import { Notice } from "@/components/shared/notice";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { playersResource } from "@/features/players/resource";
import { isApiError } from "@/lib/api/error";
import { getSessionToken } from "@/lib/auth/session";
import { POSITION_LABELS } from "@/lib/labels";
import type { Player } from "@/types/api";

async function loadPlayers(): Promise<Player[] | null> {
  try {
    return await playersResource.listAll({ sort: "squad_number", order: "asc" });
  } catch (error) {
    if (!isApiError(error)) throw error;
    console.error("Could not load the squad", error);
    return null;
  }
}

/** The API shows the players only to signed-in users. */
export async function Squad() {
  if (!(await getSessionToken())) {
    return (
      <Notice
        icon={LockIcon}
        title="Inicia sesión para ver la plantilla"
        description="Los datos de los jugadores solo están disponibles para usuarios registrados."
      >
        <Link href="/login" className={buttonVariants()}>
          Iniciar sesión
        </Link>
      </Notice>
    );
  }

  const players = await loadPlayers();
  if (!players) return <LoadError />;
  if (players.length === 0) {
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
      {players.map((player) => (
        <li key={player.id}>
          <PlayerCard player={player} />
        </li>
      ))}
    </ul>
  );
}

function PlayerCard({ player }: { player: Player }) {
  return (
    <Link
      href={`/player/${player.id}`}
      className="relative flex h-full flex-col items-center gap-3 rounded-xl bg-linear-to-br from-brand-deep to-brand p-6 text-center text-white shadow-md transition-transform outline-none hover:-translate-y-1 focus-visible:ring-3 focus-visible:ring-ring"
    >
      {player.injured && (
        <Badge className="absolute top-3 right-3 bg-destructive text-white">Lesionado</Badge>
      )}
      <span className="mt-4 text-7xl leading-none font-extrabold">{player.squad_number}</span>
      <h3 className="text-xl font-bold">{player.nick_name}</h3>
      <p className="text-sm text-white/80">{POSITION_LABELS[player.position]}</p>
      <dl className="mt-auto flex gap-4 text-sm [&_dd]:font-semibold [&_dt]:text-xs [&_dt]:text-white/70">
        <div>
          <dt>Val.</dt>
          <dd>{player.rating}</dd>
        </div>
        <div>
          <dt>Goles</dt>
          <dd>{player.goals}</dd>
        </div>
        {player.position === "por" ? (
          <div>
            <dt>Paradas</dt>
            <dd>{player.saves}</dd>
          </div>
        ) : (
          <div>
            <dt>Asist.</dt>
            <dd>{player.assists}</dd>
          </div>
        )}
      </dl>
    </Link>
  );
}
