import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { isApiError } from "@/lib/api/error";
import { authenticatedRequest } from "@/lib/auth/session";
import { countryName, FOOT_LABELS, POSITION_LABELS } from "@/lib/labels";
import { parseRouteId } from "@/lib/route-id";
import type { Player } from "@/types/api";

export const metadata: Metadata = { title: "Jugador" };

type Props = PageProps<"/player/[id]">;

export default function PlayerPage({ params }: Props) {
  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-xl" />}>
      <PlayerProfile params={params} />
    </Suspense>
  );
}

async function getPlayer(id: number): Promise<Player | null> {
  try {
    return await authenticatedRequest<Player>(`/players/${id}`);
  } catch (error) {
    if (isApiError(error, 404)) return null;
    throw error;
  }
}

async function PlayerProfile({ params }: Pick<Props, "params">) {
  const id = parseRouteId((await params).id);
  const player = id === null ? null : await getPlayer(id);
  if (!player) notFound();

  const countries = [player.country_iso2, player.secondary_country_iso2]
    .filter((code) => code !== undefined && code !== "")
    .map((code) => countryName(code as string));

  return (
    <div className="space-y-8">
      <header className="flex flex-col items-center justify-between gap-6 text-center sm:flex-row sm:text-left">
        <div>
          <p className="text-6xl font-extrabold text-brand-light">{player.squad_number}</p>
          <h1 className="text-4xl font-bold text-primary sm:text-5xl">{player.nick_name}</h1>
          <p className="mt-2 text-muted-foreground">{POSITION_LABELS[player.position]}</p>
        </div>
        <Image
          src="/images/club-shirt.jpg"
          alt="Camiseta de Browers FC"
          width={224}
          height={224}
          className="w-40 rounded-2xl border object-cover shadow-lg sm:w-56"
        />
      </header>

      {player.career_summary && (
        <section className="rounded-xl bg-muted p-6">
          <h2 className="mb-2 font-semibold text-primary">Resumen de carrera</h2>
          <p className="whitespace-pre-line">{player.career_summary}</p>
        </section>
      )}

      <FactGrid
        title="Ficha"
        facts={{
          Nacionalidad: countries.join(" / "),
          Altura: `${player.height} cm`,
          Edad: player.age,
          "Pie hábil": FOOT_LABELS[player.foot],
          Estado: player.injured ? "Lesionado" : "Disponible",
        }}
      />
      <FactGrid
        title="Estadísticas"
        facts={{
          Partidos: player.matches,
          Valoración: `${player.rating}/100`,
          Goles: player.goals,
          Asistencias: player.assists,
          Paradas: player.saves,
          MVP: player.mvp_count,
          "Tarjetas amarillas": player.y_cards,
          "Tarjetas rojas": player.r_cards,
        }}
      />
    </div>
  );
}

interface FactGridProps {
  title: string;
  facts: Record<string, string | number>;
}

function FactGrid({ title, facts }: FactGridProps) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-semibold text-primary">{title}</h2>
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Object.entries(facts).map(([label, value]) => (
          <div key={label} className="rounded-xl border p-4">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-lg font-medium">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
