import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/container";
import { PageTitle } from "@/components/layout/section";
import { Squad } from "@/features/squad/squad";

export const metadata: Metadata = { title: "Plantilla" };

/** The page is the same for everybody, so it is served without running any code. */
export const ensureStatic = "navigation";

export default function TeamPage() {
  return (
    <div className="bg-secondary">
      <PageContainer className="space-y-10">
        <PageTitle>Plantilla</PageTitle>
        <Squad />
      </PageContainer>
    </div>
  );
}
