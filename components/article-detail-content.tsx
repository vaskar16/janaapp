"use client";

import Link from "next/link";
import { CalendarDays, Eye } from "lucide-react";
import type { Article } from "@/lib/types";
import { ArticleCard } from "./article-card";
import { ArticleContent } from "./article-content";
import { AdSlot } from "./ad-slot";
import { ShareButtons } from "./share-buttons";
import { useLanguage } from "./language-provider";

export function ArticleDetailContent({
  article,
  related,
  embedUrl,
}: {
  article: Article;
  related: Article[];
  embedUrl: string | null;
}) {
  const { language, text } = useLanguage();
  const title = language === "bn" ? article.title_bn : article.title_en;
  const excerpt = language === "bn" ? article.excerpt_bn : article.excerpt_en;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link href="/" className="hover:text-[#1d4e89]">{text.home}</Link>
        <span>/</span>
        <Link href={`/category/${article.category}`} className="hover:text-[#1d4e89]">{text.categories[article.category]}</Link>
        <span>/</span>
        <span className="text-slate-700">{title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article>
          <span className="rounded-md border border-[#ff9966]/40 bg-[#fff7f2] px-3 py-1 text-xs font-bold text-[#12345b]">{text.categories[article.category]}</span>
          <h1 className="mt-4 text-3xl font-black leading-tight text-slate-950 md:text-4xl">{title}</h1>
          <p className="mt-3 text-lg leading-7 text-slate-600">{excerpt}</p>
          <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-slate-500">
            <span className="flex items-center gap-1">
              <CalendarDays size={14} /> {text.updated} {new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-IN", { dateStyle: "medium" }).format(new Date(article.updatedAt))}
            </span>
            <span className="flex items-center gap-1"><Eye size={14} /> {article.views.toLocaleString(language === "bn" ? "bn-BD" : "en-IN")} {text.views}</span>
          </div>
          <img src={article.featuredImage} alt={title} className="mt-6 h-72 w-full rounded-xl object-cover md:h-[420px]" />

          <div className="mt-8"><ArticleContent article={article} /></div>

          {embedUrl && (
            <div className="mt-8">
              <h2 className="mb-4 text-xl font-black">{text.videoGuide}</h2>
              <div className="aspect-video overflow-hidden rounded-xl">
                <iframe className="h-full w-full" src={embedUrl} title={title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
              </div>
            </div>
          )}

          <div className="mt-8"><AdSlot slot="in-article" /></div>

          <a
            href={article.officialPortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 flex min-h-14 items-center justify-center rounded-lg bg-[#12345b] px-6 py-3 text-center font-bold text-white shadow-sm hover:bg-[#0b2a4b]"
          >
            {article.officialPortalLabel}
          </a>

          <section className="mt-8 border-t border-slate-200 pt-6">
            <h2 className="mb-4 font-black text-slate-950">{text.shareGuide}</h2>
            <ShareButtons title={title} />
          </section>
        </article>

        <aside className="space-y-6">
          <AdSlot slot="sidebar" />
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="font-black text-slate-950">{text.quickLinks}</h2>
            <Link href={`/category/${article.category}`} className="mt-3 block text-sm font-bold text-[#1d4e89]">
              {text.moreCategoryGuides}
            </Link>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-5 text-2xl font-black text-slate-950">{text.relatedArticles}</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {related.map((item) => <ArticleCard key={item.id} article={item} />)}
          </div>
        </section>
      )}
    </div>
  );
}
