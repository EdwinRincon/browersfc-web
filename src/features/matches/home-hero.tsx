import Image from "next/image";
import Link from "next/link";

import { CLUB } from "@/config/club";
import { LiveScore } from "@/features/live/live-score";
import { tryLoad } from "@/lib/api/try-load";
import { formatDateTime } from "@/lib/dates";
import type { Match } from "@/types/api";

import { matchLabel } from "./label";
import { getSchedule } from "./queries";

/** First screen of the website: the team, and its next match or its last result. */
export async function HomeHero() {
  const result = await tryLoad(getSchedule);
  const { featured, headline, results } = result.ok
    ? result.data
    : { featured: null, headline: CLUB.name, results: [] };
  const match = featured ?? results[0];

  return (
    <section className="bg-brand text-white">
      <div className="flex flex-col-reverse lg:flex-row">
        <div className="flex flex-1 flex-col items-start justify-center gap-5 px-4 py-10 sm:px-8 sm:py-14 xl:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <h1 className="display text-[clamp(3.375rem,7.4vw,6.5rem)] leading-[0.88]">{headline}</h1>
          <p className="max-w-[40ch] text-lg">{summary(featured)}</p>
          <div className="flex flex-wrap gap-3 text-[17px] font-bold">
            <Link
              href="/matches"
              className="inline-flex min-h-13 items-center bg-white px-6 text-primary transition-colors hover:bg-brand-lavender"
            >
              Ver los partidos
            </Link>
            <Link
              href="/team"
              className="inline-flex min-h-13 items-center border-2 border-white px-6 transition-colors hover:bg-white/15"
            >
              Conocer al equipo
            </Link>
          </div>
        </div>
        <Image
          src="/images/team.jpg"
          alt="Jugadores del Browers FC posando sobre el césped con la camiseta morada, blanca y negra"
          width={960}
          height={720}
          sizes="(min-width: 1024px) 57vw, 100vw"
          preload
          className="h-[clamp(18rem,44vw,37.5rem)] w-full object-cover lg:w-[57%]"
        />
      </div>
      {match && <LiveScore key={match.id} match={match} />}
    </section>
  );
}

function summary(match: Match | null): string {
  if (!match) return CLUB.description;
  return [matchLabel(match), formatDateTime(match.kickoff), match.location]
    .filter(Boolean)
    .join(" · ");
}
