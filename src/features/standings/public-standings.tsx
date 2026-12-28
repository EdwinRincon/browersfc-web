import { Section } from "@/components/layout/section";
import { tryLoad } from "@/lib/api/try-load";

import { getPublicStandings } from "./queries";
import { StandingsTable } from "./standings-table";

export async function PublicStandings() {
  const result = await tryLoad(getPublicStandings);
  if (!result.ok || result.data.length === 0) return null;

  return (
    <Section title="Clasificación" tinted>
      <StandingsTable standings={result.data} />
    </Section>
  );
}
