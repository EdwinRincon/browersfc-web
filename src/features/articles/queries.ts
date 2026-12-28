import "server-only";

import { getPublic, getPublicList } from "@/lib/api/public";
import type { Article } from "@/types/api";

const LATEST_LIMIT = 6;

export async function getLatestArticles(): Promise<Article[]> {
  return getPublicList<Article>("/articles", {
    page: 0,
    pageSize: LATEST_LIMIT,
    sort: "date",
    order: "desc",
  });
}

export async function getArticle(id: number): Promise<Article | null> {
  return getPublic<Article>(`/articles/${id}`);
}
