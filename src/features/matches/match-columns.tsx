import { SectionTitle } from "@/components/layout/section";
import { LoadError } from "@/components/shared/load-error";
import { tryLoad } from "@/lib/api/try-load";

import { MatchRows } from "./match-rows";
import { getSchedule } from "./queries";

/** Matches to play next to the results. `limit` is the most of each to show. */
export async function MatchColumns({ limit }: { limit?: number }) {
  const result = await tryLoad(getSchedule);
  if (!result.ok) return <LoadError />;
  const { upcoming, results } = result.data;

  return (
    <div className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
      <section className="space-y-6">
        <SectionTitle>Próximos partidos</SectionTitle>
        <MatchRows
          matches={upcoming.slice(0, limit)}
          empty="Aquí aparecerá el próximo partido en cuanto tenga fecha."
        />
      </section>
      <section className="space-y-6">
        <SectionTitle>Resultados</SectionTitle>
        <MatchRows
          matches={results.slice(0, limit)}
          empty="Todavía no hay resultados esta temporada."
        />
      </section>
    </div>
  );
}
