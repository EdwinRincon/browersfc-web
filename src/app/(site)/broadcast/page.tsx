import { CalendarOffIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { PageContainer } from "@/components/layout/container";
import { PageTitle } from "@/components/layout/section";
import { Notice } from "@/components/shared/notice";
import { Skeleton } from "@/components/ui/skeleton";
import { Broadcaster } from "@/features/cameras/broadcaster";
import { matchLabel } from "@/features/matches/label";
import { getSchedule } from "@/features/matches/queries";
import { requireUser } from "@/lib/auth/session";
import { formatDateTime } from "@/lib/dates";

export const metadata: Metadata = { title: "Emitir", robots: { index: false } };

export default function BroadcastPage() {
  return (
    <PageContainer className="max-w-2xl space-y-8">
      <PageTitle>Emitir</PageTitle>
      <Suspense fallback={<Skeleton className="h-80 rounded-xl" />}>
        <NextMatch />
      </Suspense>
    </PageContainer>
  );
}

async function NextMatch() {
  await requireUser();
  const { featured } = await getSchedule();
  if (!featured) {
    return (
      <Notice
        icon={CalendarOffIcon}
        title="No hay partidos"
        description="Podrás emitir cuando haya un partido programado."
      />
    );
  }

  return (
    <>
      <p className="text-lg">
        <strong>{matchLabel(featured)}</strong>
        <br />
        {formatDateTime(featured.kickoff)}. Las cámaras se abren 30 minutos antes.
      </p>
      <Broadcaster key={featured.id} match={featured} />
    </>
  );
}
