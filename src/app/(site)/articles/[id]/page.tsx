import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PageContainer } from "@/components/layout/container";
import { PageTitle } from "@/components/layout/section";
import { Skeleton } from "@/components/ui/skeleton";
import { ArticleImage } from "@/features/articles/article-image";
import { getArticle } from "@/features/articles/queries";
import { formatDate } from "@/lib/dates";
import { parseRouteId } from "@/lib/route-id";
import type { Article } from "@/types/api";

type Props = PageProps<"/articles/[id]">;

async function loadArticle(params: Props["params"]): Promise<Article | null> {
  const id = parseRouteId((await params).id);
  return id === null ? null : getArticle(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await loadArticle(params);
  if (!article) return { title: "Noticia no encontrada" };
  return { title: article.title, description: article.content.slice(0, 160) };
}

/** The page is created with its first visit, and is then the same for everybody. */
export const ensureStatic = "navigation";

/** Next.js needs an ID in the build, which cannot depend on the API. No record has this one. */
export function generateStaticParams() {
  return [{ id: "0" }];
}

export default function ArticlePage({ params }: Props) {
  return (
    <PageContainer className="max-w-4xl">
      <Suspense fallback={<Skeleton className="h-96" />}>
        <ArticleContent params={params} />
      </Suspense>
    </PageContainer>
  );
}

async function ArticleContent({ params }: Pick<Props, "params">) {
  const article = await loadArticle(params);
  if (!article) notFound();

  return (
    <article className="space-y-7">
      <header className="space-y-3">
        <time dateTime={article.date} className="text-muted-foreground">
          {formatDate(article.date)}
        </time>
        <PageTitle>{article.title}</PageTitle>
      </header>
      <ArticleImage article={article} className="max-h-120 w-full object-cover" preload />
      <div className="max-w-[68ch] text-lg leading-relaxed whitespace-pre-line">
        {article.content}
      </div>
    </article>
  );
}
