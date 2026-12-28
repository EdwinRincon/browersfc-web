import type { Metadata } from "next";

import { SiteShell } from "@/components/layout/site-shell";
import { NotFoundNotice } from "@/components/shared/not-found-notice";

export const metadata: Metadata = { title: "Página no encontrada" };

/** Unknown URLs are outside of every layout, so this page brings the header and footer. */
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundNotice />
    </SiteShell>
  );
}
