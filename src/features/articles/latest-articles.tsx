import { NewspaperIcon } from "lucide-react";
import Link from "next/link";

import { LoadError } from "@/components/shared/load-error";
import { Notice } from "@/components/shared/notice";
import { tryLoad } from "@/lib/api/try-load";
import { formatDate } from "@/lib/dates";
import type { Article } from "@/types/api";

import { ArticleImage } from "./article-image";
import { getLatestArticles } from "./queries";

export async function LatestArticles() {
  const result = await tryLoad(getLatestArticles);
  if (!result.ok) return <LoadError />;
  if (result.data.length === 0) {
    return (
      <Notice
        icon={NewspaperIcon}
        title="No hay noticias"
        description="Vuelve pronto para ver las últimas noticias del equipo."
      />
    );
  }

  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {result.data.map((article) => (
        <li key={article.id}>
          <ArticleCard article={article} />
        </li>
      ))}
    </ul>
  );
}

function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border shadow-sm transition-shadow focus-within:ring-3 focus-within:ring-ring/50 hover:shadow-lg">
      <div className="overflow-hidden">
        <ArticleImage
          article={article}
          className="h-48 w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex grow flex-col gap-2 p-4">
        <time dateTime={article.date} className="text-xs text-muted-foreground">
          {formatDate(article.date)}
        </time>
        <h3 className="line-clamp-2 text-lg font-semibold text-primary">
          {/* The link covers the whole card */}
          <Link
            href={`/articles/${article.id}`}
            className="outline-none after:absolute after:inset-0"
          >
            {article.title}
          </Link>
        </h3>
        <p className="line-clamp-3 text-sm text-muted-foreground">{article.content}</p>
      </div>
    </article>
  );
}
