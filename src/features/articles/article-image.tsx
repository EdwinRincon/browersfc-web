import { RemoteImage } from "@/components/shared/remote-image";
import { cn } from "@/lib/utils";
import type { Article } from "@/types/api";

interface ArticleImageProps {
  article: Pick<Article, "img_banner">;
  className?: string;
  preload?: boolean;
}

/** Decorative: the title of the article is always next to it. */
export function ArticleImage({ article, className, preload }: ArticleImageProps) {
  return (
    <RemoteImage
      src={article.img_banner}
      fallback="/images/article-default.jpg"
      alt=""
      width={640}
      height={427}
      className={cn("bg-secondary", className)}
      preload={preload}
    />
  );
}
