"use client";

import { EntityDialog } from "@/features/admin/components/entity-dialog";
import type { FormField, SelectOption } from "@/features/admin/form-fields";
import { toDateInput } from "@/lib/dates";
import type { Article } from "@/types/api";

import { saveArticle } from "./actions";
import { articleSchema } from "./schema";

interface ArticleDialogProps {
  article?: Article;
  seasons: SelectOption[];
  /** Season of the new articles. */
  defaultSeason?: number;
}

export function ArticleDialog({ article, seasons, defaultSeason }: ArticleDialogProps) {
  const fields: FormField[] = [
    { name: "title", label: "Título", type: "text", wide: true },
    { name: "content", label: "Contenido", type: "textarea", wide: true },
    { name: "date", label: "Fecha", type: "date" },
    { name: "season_id", label: "Temporada", type: "select", options: seasons },
    { name: "img_banner", label: "URL de la imagen (opcional)", type: "url", wide: true },
  ];

  return (
    <EntityDialog
      entityName="noticia"
      entity={article && { id: article.id, label: article.title }}
      fields={fields}
      schema={articleSchema}
      defaultValues={{
        title: article?.title ?? "",
        content: article?.content ?? "",
        date: toDateInput(article?.date),
        season_id: String(article?.season.id ?? defaultSeason ?? ""),
        img_banner: article?.img_banner ?? "",
      }}
      save={saveArticle}
    />
  );
}
