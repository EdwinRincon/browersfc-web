import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { LatestArticles } from "@/features/articles/latest-articles";
import { FeaturedMatchCard } from "@/features/matches/featured-match-card";

export default function HomePage() {
  return (
    <div className="space-y-12">
      <h1 className="sr-only">Browers FC</h1>
      <Suspense fallback={<Skeleton className="h-72 w-full rounded-xl" />}>
        <FeaturedMatchCard />
      </Suspense>
      <section id="noticias" aria-labelledby="noticias-title" className="scroll-mt-20">
        <h2 id="noticias-title" className="mb-6 text-2xl font-semibold text-primary">
          Últimas noticias
        </h2>
        <Suspense fallback={<ArticlesSkeleton />}>
          <LatestArticles />
        </Suspense>
      </section>
    </div>
  );
}

function ArticlesSkeleton() {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((key) => (
        <Skeleton key={key} className="h-80 rounded-xl" />
      ))}
    </div>
  );
}
