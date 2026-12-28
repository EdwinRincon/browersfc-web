import { UsersIcon } from "lucide-react";
import Link from "next/link";

import { SectionTitle } from "@/components/layout/section";
import { LoadError } from "@/components/shared/load-error";
import { Notice } from "@/components/shared/notice";
import { tryLoad } from "@/lib/api/try-load";
import {
  POSITION_LABELS,
  POSITION_LINE_LABELS,
  POSITION_LINES,
  type PositionLine,
} from "@/lib/labels";
import { cn } from "@/lib/utils";
import type { PlayerSeasonStats } from "@/types/api";

import { getSquad } from "./queries";

const LINES = Object.entries(POSITION_LINE_LABELS) as [PositionLine, string][];

/** The colours of the shirt tell the lines of the team apart. */
const LINE_COLORS: Record<PositionLine, string> = {
  goalkeepers: "bg-foreground text-white",
  defenders: "bg-white text-primary",
  midfielders: "bg-brand text-white",
  forwards: "bg-brand-deep text-white",
};

/** The whole squad, line by line. */
export async function Squad() {
  const result = await tryLoad(getSquad);
  if (!result.ok) return <LoadError />;
  if (result.data.length === 0) return <NoPlayers />;

  const byLine = Object.groupBy(result.data, ({ player }) => POSITION_LINES[player.position]);
  return (
    <div className="space-y-12">
      {LINES.map(([line, label]) => {
        const players = byLine[line];
        return (
          players && (
            <section key={line} className="space-y-6">
              <SectionTitle>{label}</SectionTitle>
              <PlayerGrid players={players} />
            </section>
          )
        );
      })}
    </div>
  );
}

/** The players with the lowest numbers. */
export async function SquadPreview({ limit }: { limit: number }) {
  const result = await tryLoad(getSquad);
  if (!result.ok) return <LoadError />;
  if (result.data.length === 0) return <NoPlayers />;
  return <PlayerGrid players={result.data.slice(0, limit)} />;
}

function NoPlayers() {
  return (
    <Notice
      icon={UsersIcon}
      title="Todavía no hay jugadores"
      description="La plantilla se publicará próximamente."
    />
  );
}

function PlayerGrid({ players }: { players: PlayerSeasonStats[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {players.map(({ player, squad_number }) => (
        <li key={player.id}>
          <Link
            href={`/player/${player.id}`}
            className={cn(
              "relative flex aspect-3/4 flex-col justify-end overflow-hidden p-4 outline-none hover:underline focus-visible:ring-4 focus-visible:ring-ring",
              LINE_COLORS[POSITION_LINES[player.position]],
            )}
          >
            <span
              aria-hidden
              className="absolute -top-2 right-2 display text-[clamp(9rem,22vw,13rem)] leading-none opacity-20 lg:text-[clamp(9rem,13vw,12rem)]"
            >
              {squad_number}
            </span>
            <span className="relative display text-[1.625rem] break-words">{player.nick_name}</span>
            <span className="relative text-[15px]">
              {POSITION_LABELS[player.position]}
              {squad_number !== null && ` · ${squad_number}`}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
