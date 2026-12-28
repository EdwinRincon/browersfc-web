import { NewspaperIcon } from "lucide-react";
import Link from "next/link";

import { LoadError } from "@/components/shared/load-error";
import { Notice } from "@/components/shared/notice";
import { tryLoad } from "@/lib/api/try-load";
import { formatDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Article } from "@/types/api";

import { ArticleImage } from "./article-image";
import { getArticles } from "./queries";

/** The newest article, large, next to the titles of the following ones. */
export async function LatestArticles({ limit }: { limit: number }) {
  const result = await tryLoad(getArticles);
  if (!result.ok) return <LoadError />;

  const [newest, ...others] = result.data.slice(0, limit);
  if (!newest) return <NoArticles />;

  return (
    <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[1.4fr_1fr]">
      <FeaturedArticle article={newest} />
      <ul>
        {others.map((article) => (
          <li key={article.id} className="border-t py-5 first:border-t-0 first:pt-0">
            <h3 className="display text-3xl font-bold">
              <Link
                href={`/articles/${article.id}`}
                className="underline-offset-4 hover:text-brand hover:underline"
              >
                {article.title}
              </Link>
            </h3>
            <ArticleDate article={article} className="mt-1.5 text-muted-foreground" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Every article, with its picture. */
export async function ArticleGrid() {
  const result = await tryLoad(getArticles);
  if (!result.ok) return <LoadError />;
  if (result.data.length === 0) return <NoArticles />;

  return (
    <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {result.data.map((article) => (
        <li key={article.id} className="group relative space-y-3">
          <ArticleImage article={article} className="aspect-3/2 w-full object-cover" />
          <ArticleDate article={article} className="text-muted-foreground" />
          <h2 className="display text-3xl font-bold underline-offset-4 group-hover:underline">
            <CardLink article={article} />
          </h2>
          <p className="line-clamp-3 text-muted-foreground">{article.content}</p>
        </li>
      ))}
    </ul>
  );
}

function FeaturedArticle({ article }: { article: Article }) {
  return (
    <article className="group relative grid bg-brand text-white sm:grid-cols-2">
      <ArticleImage article={article} className="h-64 w-full object-cover sm:h-full sm:min-h-85" />
      <div className="flex flex-col justify-end gap-2.5 p-7">
        <ArticleDate article={article} />
        <h3 className="display text-4xl underline-offset-4 group-hover:underline">
          <CardLink article={article} />
        </h3>
        <p className="line-clamp-3">{article.content}</p>
      </div>
    </article>
  );
}

/** Link that covers the closest positioned ancestor. */
function CardLink({ article }: { article: Article }) {
  return (
    <Link
      href={`/articles/${article.id}`}
      className="outline-none after:absolute after:inset-0 focus-visible:after:ring-4 focus-visible:after:ring-ring"
    >
      {article.title}
    </Link>
  );
}

function ArticleDate({ article, className }: { article: Article; className?: string }) {
  return (
    <time dateTime={article.date} className={cn("block text-[15px]", className)}>
      {formatDate(article.date)}
    </time>
  );
}

function NoArticles() {
  return (
    <Notice
      icon={NewspaperIcon}
      title="No hay noticias"
      description="Vuelve pronto para ver las últimas noticias del equipo."
    />
  );
}
