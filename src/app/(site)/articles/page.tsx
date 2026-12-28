import type { Metadata } from "next";

import { PageContainer } from "@/components/layout/container";
import { PageTitle } from "@/components/layout/section";
import { ArticleGrid } from "@/features/articles/article-list";

export const metadata: Metadata = { title: "Noticias" };

/** The page is the same for everybody, so it is served without running any code. */
export const ensureStatic = "navigation";

export default function ArticlesPage() {
  return (
    <PageContainer className="space-y-10">
      <PageTitle>Noticias</PageTitle>
      <ArticleGrid />
    </PageContainer>
  );
}
