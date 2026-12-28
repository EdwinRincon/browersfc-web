import "server-only";

import { getPublic, getPublicList } from "@/lib/api/public";
import type { Article } from "@/types/api";

const ARTICLE_LIMIT = 50;

/** The newest first. */
export async function getArticles(): Promise<Article[]> {
  return getPublicList<Article>("/articles", {
    page: 0,
    pageSize: ARTICLE_LIMIT,
    sort: "date",
    order: "desc",
  });
}

export async function getArticle(id: number): Promise<Article | null> {
  return getPublic<Article>(`/articles/${id}`);
}
