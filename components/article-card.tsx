"use client";

import Link from "next/link";
import { Clock, Image as ImageIcon, TrendingUp } from "lucide-react";
import type { Article } from "@/lib/types";
import { useLanguage } from "./language-provider";

export function ArticleCard({ article, featured = false }: { article: Article; featured?: boolean }) {
  const { language, text } = useLanguage();
  const title = language === "bn" ? article.title_bn : article.title_en;
  return (
    <article className={`article-card group overflow-hidden border border-slate-200 bg-white ${featured ? "md:grid md:grid-cols-[1.15fr_1fr]" : ""}`}>
      <Link href={`/articles/${article.slug}`} aria-label={title} className="block overflow-hidden">
        {article.featuredImage.trim() ? (
          <img
            src={article.featuredImage}
            alt={title}
            className={`h-48 w-full object-cover transition duration-300 group-hover:scale-[1.02] ${featured ? "md:h-full" : ""}`}
          />
        ) : (
          <div
            aria-hidden="true"
            className={`grid h-48 w-full place-items-center bg-slate-100 text-slate-400 ${featured ? "md:h-full md:min-h-64" : ""}`}
          >
            <ImageIcon size={28} strokeWidth={1.5} />
          </div>
        )}
      </Link>
      <div className="p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <Link href={`/category/${article.category}`} data-category={article.category} className="category-pill rounded-md px-3 py-1 text-xs font-bold">
            {text.categories[article.category]}
          </Link>
          {article.isTrending && <TrendingUp size={16} className="text-[#1f7a52]" />}
        </div>
        <Link href={`/articles/${article.slug}`}>
          <h3 className="text-lg font-bold leading-snug text-slate-950 group-hover:text-[#1d4e89]">
            {title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
          {language === "bn" ? article.excerpt_bn : article.excerpt_en}
        </p>
        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
          <Clock size={14} />
          {new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-IN", { dateStyle: "medium" }).format(new Date(article.createdAt))}
        </div>
      </div>
    </article>
  );
}
