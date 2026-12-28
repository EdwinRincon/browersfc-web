import type { Metadata } from "next";
import Link from "next/link";

import { AdminPage } from "@/features/admin/components/admin-page";
import { DataTable, type Column } from "@/features/admin/components/data-table";
import { DeleteDialog } from "@/features/admin/components/delete-dialog";
import { parseListParams } from "@/features/admin/list-params";
import { getSeasonOptions } from "@/features/admin/options";
import { deleteArticle } from "@/features/articles/actions";
import { ArticleDialog } from "@/features/articles/article-dialog";
import { articlesResource, articlesSorting } from "@/features/articles/resource";
import { formatDate, formatDateTime } from "@/lib/dates";
import { seasonLabel } from "@/lib/labels";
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
  { header: "Temporada", sortKey: "season", cell: (article) => seasonLabel(article.season.year) },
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
      actions={<CreateArticle />}
    >
      <ArticlesTable searchParams={searchParams} />
    </AdminPage>
  );
}

async function CreateArticle() {
  return <ArticleDialog seasons={await getSeasonOptions()} />;
}

async function ArticlesTable({ searchParams }: Pick<Props, "searchParams">) {
  const params = parseListParams(await searchParams, articlesSorting);
  const [data, seasons] = await Promise.all([articlesResource.list(params), getSeasonOptions()]);

  return (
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
  );
}
