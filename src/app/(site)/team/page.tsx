import type { Metadata } from "next";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MatchList } from "@/features/matches/match-list";
import { Squad } from "@/features/squad/squad";

export const metadata: Metadata = { title: "Equipo" };

export default function TeamPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold tracking-tight text-primary">Equipo</h1>
      <Tabs defaultValue="squad" className="gap-6">
        <TabsList>
          <TabsTrigger value="squad" className="px-4">
            Plantilla
          </TabsTrigger>
          <TabsTrigger value="matches" className="px-4">
            Partidos
          </TabsTrigger>
        </TabsList>
        <TabsContent value="squad">
          <Suspense fallback={<Skeleton className="h-96 rounded-xl" />}>
            <Squad />
          </Suspense>
        </TabsContent>
        <TabsContent value="matches">
          <Suspense fallback={<Skeleton className="h-96 rounded-xl" />}>
            <MatchList />
          </Suspense>
        </TabsContent>
      </Tabs>
    </div>
  );
}
