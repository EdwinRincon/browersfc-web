import { CalendarOffIcon } from "lucide-react";
import type { Metadata } from "next";

import { Container } from "@/components/layout/container";
import { PageTitle } from "@/components/layout/section";
import { Notice } from "@/components/shared/notice";
import { LiveScore } from "@/features/live/live-score";
import { getMatchToFollow } from "@/features/live/queries";
import { AlertsButton } from "@/features/notifications/alerts-button";
import { getNotificationKey } from "@/features/notifications/queries";
import { tryLoad } from "@/lib/api/try-load";
import { formatDateTime } from "@/lib/dates";

export const metadata: Metadata = {
  title: "Directo",
  description: "Marcador en directo de los partidos del Browers FC.",
};

export const ensureStatic = "navigation";

export default async function LivePage() {
  const result = await tryLoad(async () => ({
    follow: await getMatchToFollow(),
    notificationKey: await getNotificationKey(),
  }));
  const { follow, notificationKey } = result.ok
    ? result.data
    : { follow: null, notificationKey: null };

  return (
    <div className="space-y-8 py-12 sm:py-20">
      <Container className="space-y-3">
        <PageTitle>Directo</PageTitle>
        {follow && (
          <p className="text-lg text-muted-foreground">
            {[formatDateTime(follow.match.kickoff), follow.match.location]
              .filter(Boolean)
              .join(" · ")}
          </p>
        )}
      </Container>
      {follow ? (
        <div className="border-y">
          <LiveScore key={follow.match.id} match={follow.match} goals={follow.goals} />
        </div>
      ) : (
        <Container>
          <Notice
            icon={CalendarOffIcon}
            title="No hay partidos"
            description="Aquí podrás seguir el marcador del próximo partido."
          />
        </Container>
      )}
      {notificationKey && (
        <Container>
          <AlertsButton publicKey={notificationKey} />
        </Container>
      )}
    </div>
  );
}
