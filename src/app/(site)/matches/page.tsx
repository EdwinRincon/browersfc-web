import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/container";
import { PageTitle } from "@/components/layout/section";
import { MatchColumns } from "@/features/matches/match-columns";
import { PublicStandings } from "@/features/standings/public-standings";

export const metadata: Metadata = { title: "Partidos" };

/** The page is the same for everybody, so it is served without running any code. */
export const ensureStatic = "navigation";

export default function MatchesPage() {
  return (
    <>
      <PageContainer className="space-y-10">
        <PageTitle>Partidos</PageTitle>
        <MatchColumns />
      </PageContainer>
      <PublicStandings />
    </>
  );
}
