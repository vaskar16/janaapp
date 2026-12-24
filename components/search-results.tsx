"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Article } from "@/lib/types";
import { categories } from "@/lib/categories";
import { ArticleCard } from "./article-card";
import { useLanguage } from "./language-provider";

export function SearchResults({
  articles,
  initialQuery = "",
  initialCategory = "",
}: {
  articles: Article[];
  initialQuery?: string;
  initialCategory?: string;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const { text } = useLanguage();

  const results = useMemo(() => {
    const normalized = query.toLowerCase().trim();
    return articles.filter((article) => {
      const inCategory = !category || article.category === category;
      const haystack = [
        article.title_en,
        article.title_bn,
        article.excerpt_en,
        article.excerpt_bn,
        ...article.tags,
        article.category,
      ].join(" ").toLowerCase();
      return inCategory && (!normalized || haystack.includes(normalized));
    });
  }, [articles, query, category]);

  return (
    <div>
      <h1 className="text-3xl font-black text-slate-950">{text.searchPageTitle}</h1>
      <p className="mt-2 text-slate-600">{text.searchPageDescription}</p>
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row">
          <label className="flex flex-1 items-center gap-3 rounded-xl border border-slate-200 px-4">
            <Search size={18} className="text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={text.searchPlaceholder}
              className="h-12 w-full outline-none"
            />
          </label>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="h-12 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700"
          >
            <option value="">{text.allCategories}</option>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>
                {text.categories[item.slug]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-6 text-sm font-semibold text-slate-500">
        {results.length} {text.results}
      </p>
      <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {results.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </div>
  );
}
