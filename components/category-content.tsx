"use client";

import type { ArticleCategory, Article } from "@/lib/types";
import { ArticleCard } from "./article-card";
import { useLanguage } from "./language-provider";

export function CategoryContent({
  slug,
  articles,
}: {
  slug: ArticleCategory;
  articles: Article[];
}) {
  const { text } = useLanguage();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="rounded-lg border border-slate-200 border-l-4 border-l-[#ff9966] bg-white px-5 py-5 shadow-sm">
        <p className="text-sm font-bold text-[#1d4e89]">{text.categories[slug]}</p>
        <h1 className="mt-1 text-2xl font-black text-slate-950">{text.categories[slug]}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{text.categoryDescriptions[slug]}</p>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => <ArticleCard key={article.id} article={article} />)}
      </div>
      {articles.length === 0 && (
        <p className="mt-6 rounded-lg border border-slate-200 bg-white p-5 text-slate-600">
          {text.noArticlesInCategory}
        </p>
      )}
    </div>
  );
}
