import type { ReactNode } from "react";

import { requireAdmin } from "@/lib/auth/session";

/**
 * Renders its children only for administrators. It wraps the components that load data because
 * a check in the layout would not stop them: Next.js renders layouts and pages in parallel.
 */
export async function AdminGate({ children }: { children: ReactNode }) {
  await requireAdmin();
  return children;
}
