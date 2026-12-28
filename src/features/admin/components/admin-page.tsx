import { Suspense, type ReactNode } from "react";

import { Skeleton } from "@/components/ui/skeleton";

import { AdminGate } from "./admin-gate";

interface AdminPageProps {
  title: string;
  description: string;
  /** Buttons next to the title. They may load data. */
  actions?: ReactNode;
  children: ReactNode;
}

/** Heading of an admin page. The rest of the page streams in when its data is ready. */
export function AdminPage({ title, description, actions, children }: AdminPageProps) {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>
        <Suspense fallback={<Skeleton className="h-8 w-36" />}>
          <AdminGate>{actions}</AdminGate>
        </Suspense>
      </header>
      <Suspense fallback={<TableSkeleton />}>
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </div>
  );
}

const SKELETON_ROWS = 8;

function TableSkeleton() {
  return (
    <div role="status" aria-label="Cargando" className="space-y-2">
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <Skeleton key={index} className="h-10 w-full" />
      ))}
    </div>
  );
}
