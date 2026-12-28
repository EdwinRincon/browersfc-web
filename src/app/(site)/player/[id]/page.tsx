import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Container, PageContainer } from "@/components/layout/container";
import { SectionTitle } from "@/components/layout/section";
import { Skeleton } from "@/components/ui/skeleton";
import { getPlayer } from "@/features/squad/queries";
import { countryName, FOOT_LABELS, POSITION_LABELS } from "@/lib/labels";
import { parseRouteId } from "@/lib/route-id";
import type { PublicPlayer } from "@/types/api";

type Props = PageProps<"/player/[id]">;

async function loadPlayer(params: Props["params"]): Promise<PublicPlayer | null> {
  const id = parseRouteId((await params).id);
  return id === null ? null : getPlayer(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const player = await loadPlayer(params);
  return { title: player?.nick_name ?? "Jugador no encontrado" };
}

/** The page is created with its first visit, and is then the same for everybody. */
export const ensureStatic = "navigation";

/** Next.js needs an ID in the build, which cannot depend on the API. No record has this one. */
export function generateStaticParams() {
  return [{ id: "0" }];
}

export default function PlayerPage({ params }: Props) {
  return (
    <Suspense fallback={<Skeleton className="h-96 rounded-none" />}>
      <PlayerProfile params={params} />
    </Suspense>
  );
}

async function PlayerProfile({ params }: Pick<Props, "params">) {
  const player = await loadPlayer(params);
  if (!player) notFound();

  const countries = [player.country_iso2, player.secondary_country_iso2]
    .filter((code) => code !== undefined && code !== "")
    .map((code) => countryName(code as string));

  return (
    <>
      <header className="relative overflow-hidden bg-brand text-white">
        <Container className="flex min-h-72 flex-col justify-end py-10 sm:min-h-96">
          <p
            aria-hidden
            className="absolute top-0 right-4 display text-[clamp(16rem,40vw,30rem)] leading-[0.85] opacity-20 sm:right-8"
          >
            {player.squad_number}
          </p>
          <h1 className="relative display text-6xl break-words sm:text-8xl">{player.nick_name}</h1>
          <p className="relative text-lg">
            {POSITION_LABELS[player.position]}
            {player.squad_number !== null && ` · ${player.squad_number}`}
          </p>
        </Container>
      </header>
      <PageContainer className="space-y-12">
        {player.career_summary && (
          <section className="space-y-4">
            <SectionTitle>Trayectoria</SectionTitle>
            <p className="max-w-[68ch] text-lg leading-relaxed whitespace-pre-line">
              {player.career_summary}
            </p>
          </section>
        )}
        <FactGrid
          title="Ficha"
          facts={{
            Nacionalidad: countries.join(" / "),
            Altura: `${player.height} cm`,
            "Pie hábil": FOOT_LABELS[player.foot],
          }}
        />
        <FactGrid
          title="Estadísticas"
          facts={{
            Partidos: player.matches,
            Valoración: player.rating === null ? "–" : `${player.rating}/100`,
            Goles: player.goals,
            Asistencias: player.assists,
            Paradas: player.saves,
            MVP: player.mvp_count,
            "Tarjetas amarillas": player.yellow_cards,
            "Tarjetas rojas": player.red_cards,
          }}
        />
      </PageContainer>
    </>
  );
}

interface FactGridProps {
  title: string;
  facts: Record<string, string | number>;
}

function FactGrid({ title, facts }: FactGridProps) {
  return (
    <section className="space-y-5">
      <SectionTitle>{title}</SectionTitle>
      <dl className="grid grid-cols-2 gap-x-6 sm:grid-cols-4">
        {Object.entries(facts).map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end border-t py-4">
            <dt className="text-[15px] text-muted-foreground">{label}</dt>
            <dd className="display text-3xl break-words text-primary">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
