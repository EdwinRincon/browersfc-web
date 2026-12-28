import type { Metadata } from "next";

import { AccessCard } from "@/features/access/access-card";
import { InvitationButton } from "@/features/access/invitation-button";

export const metadata: Metadata = {
  title: "Invitación",
  robots: { index: false },
  referrer: "no-referrer",
};

export default function InvitationPage() {
  return (
    <AccessCard
      title="Te damos la bienvenida al equipo"
      description="Crea tu acceso con la huella, la cara o el PIN de este dispositivo. Sin contraseñas."
    >
      <InvitationButton />
    </AccessCard>
  );
}
