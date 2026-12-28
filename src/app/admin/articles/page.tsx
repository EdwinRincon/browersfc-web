import type { Metadata } from "next";
import Link from "next/link";

import { AdminPage } from "@/features/admin/components/admin-page";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { ListFilters } from "@/features/admin/components/list-filters";
import { getSeasonFilter } from "@/features/admin/filters";
import { parseListParams } from "@/features/admin/list-params";
import { getSeasonOptions } from "@/features/admin/options";
import { deleteArticle } from "@/features/articles/actions";
import { ArticleDialog } from "@/features/articles/article-dialog";
import { articlesResource, articlesSorting } from "@/features/articles/resource";
import { formatDate, formatDateTime } from "@/lib/dates";
import type { Article } from "@/types/api";

export const metadata: Metadata = { title: "Noticias" };

type Props = PageProps<"/admin/articles">;

const columns: Column<Article>[] = [
  {
    header: "Título",
    sortKey: "title",
    cell: (article) => (
      <Link href={`/articles/${article.id}`} className="hover:underline">
        {article.title}
      </Link>
    ),
  },
  { header: "Fecha", sortKey: "date", cell: (article) => formatDate(article.date) },
  {
    header: "Actualizada",
    sortKey: "updated_at",
    cell: (article) => formatDateTime(article.updated_at),
  },
];

export default function ArticlesPage({ searchParams }: Props) {
  return (
    <AdminPage
      title="Noticias"
      description="Publica y edita las noticias del club."
      actions={<CreateArticle searchParams={searchParams} />}
    >
      <ArticlesTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function CreateArticle({ searchParams }: Pick<Props, "searchParams">) {
  const [{ season }, seasons] = await Promise.all([
    getSeasonFilter(searchParams),
    getSeasonOptions(),
  ]);
  return <ArticleDialog seasons={seasons} defaultSeason={season} />;
}

async function ArticlesTable({ searchParams }: Pick<Props, "searchParams">) {
  const [filters, seasons] = await Promise.all([getSeasonFilter(searchParams), getSeasonOptions()]);
  const params = { ...parseListParams(await searchParams, articlesSorting), filters };
  const data = await articlesResource.list(params);

  return (
    <div className="space-y-4">
      <ListFilters filters={filters} seasons={seasons} />
      <DataTable
        caption="Noticias"
        columns={columns}
        data={data}
        params={params}
        rowActions={(article) => (
          <>
            <ArticleDialog article={article} seasons={seasons} />
            <DeleteDialog
              id={article.id}
              label={`la noticia «${article.title}»`}
              action={deleteArticle}
            />
          </>
        )}
      />
    </div>
  );
}
