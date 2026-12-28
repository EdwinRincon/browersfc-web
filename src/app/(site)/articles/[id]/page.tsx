import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { ArticleImage } from "@/features/articles/article-image";
import { getArticle } from "@/features/articles/queries";
import { formatDate } from "@/lib/dates";
import { parseRouteId } from "@/lib/route-id";
import type { Article } from "@/types/api";

type Props = PageProps<"/articles/[id]">;

async function loadArticle(params: Props["params"]): Promise<Article | null> {
  const id = parseRouteId((await params).id);
  await connection();
  return id === null ? null : getArticle(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await loadArticle(params);
  if (!article) return { title: "Noticia no encontrada" };
  return { title: article.title, description: article.content.slice(0, 160) };
}

export default function ArticlePage({ params }: Props) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto h-96 max-w-3xl rounded-xl" />}>
      <ArticleContent params={params} />
    </Suspense>
  );
}

async function ArticleContent({ params }: Pick<Props, "params">) {
  const article = await loadArticle(params);
  if (!article) notFound();

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <time dateTime={article.date} className="text-sm text-muted-foreground">
          {formatDate(article.date)}
        </time>
        <h1 className="text-3xl font-bold tracking-tight text-balance text-primary sm:text-4xl">
          {article.title}
        </h1>
      </header>
      <ArticleImage
        article={article}
        className="max-h-112 w-full rounded-xl object-cover"
        preload
      />
      <div className="leading-relaxed whitespace-pre-line">{article.content}</div>
    </article>
  );
}
