"use client";

import Link from "next/link";
import { ArrowRight, Search, ShieldCheck } from "lucide-react";
import type { Article } from "@/lib/types";
import { categories } from "@/lib/categories";
import { ArticleCard } from "./article-card";
import { AdSlot } from "./ad-slot";
import { useLanguage } from "./language-provider";

export function HomeContent({ articles }: { articles: Article[] }) {
  const { language, text } = useLanguage();
  const featured = articles.filter((article) => article.isFeatured);
  const trending = articles.filter((article) => article.isTrending).slice(0, 5);
  const popular = articles.filter((article) => article.isPopularService);
  const categoryStyles = [
    "border-blue-200 bg-white text-[#12345b] hover:border-[#1d4e89]",
    "border-emerald-200 bg-white text-[#1f7a52] hover:border-[#1f7a52]",
    "border-sky-200 bg-white text-[#28546e] hover:border-[#28546e]",
    "border-amber-200 bg-white text-[#7a5616] hover:border-[#b28a30]",
    "border-slate-300 bg-white text-[#315f91] hover:border-[#315f91]",
    "border-teal-200 bg-white text-[#176342] hover:border-[#176342]",
  ];
  const categoryIconStyles = [
    "bg-blue-100 text-[#12345b]",
    "bg-emerald-100 text-[#1f7a52]",
    "bg-sky-100 text-[#28546e]",
    "bg-amber-100 text-[#7a5616]",
    "bg-slate-200 text-[#315f91]",
    "bg-teal-100 text-[#176342]",
  ];

  return (
    <div>
      <section className="home-hero border-b border-[#e96f3d]">
        <div className="mx-auto max-w-7xl px-4 py-8 md:py-10">
          <div className="max-w-3xl border-l-4 border-[#ff9966] pl-5">
            <p className="text-xs font-bold tracking-[0.14em] text-[#7a3d26] uppercase">{text.heroKicker}</p>
            <h1 className="mt-2 text-3xl font-black leading-tight text-[#12345b] md:text-4xl">
              {text.heroTitle}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-700 md:text-base">
              {text.heroDescription}
            </p>
          </div>
          <form action="/search" className="mt-6 flex max-w-4xl flex-col gap-2 rounded-md border border-white/30 bg-white p-2 shadow-lg md:flex-row">
            <label className="flex h-11 flex-1 items-center gap-3 px-3 text-slate-400">
              <Search size={18} />
              <input name="q" placeholder={text.homeSearchPlaceholder} className="h-full w-full text-slate-900 outline-none" />
            </label>
            <button type="submit" className="h-11 rounded-md bg-[#ff9966] px-5 font-bold text-[#12345b] shadow-sm hover:bg-[#ffad86]">
              {text.search}
            </button>
          </form>
          <div className="mt-4 flex flex-wrap gap-2">
            {categories.map((category, index) => (
              <Link key={category.slug} href={`/category/${category.slug}`} className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${categoryStyles[index]}`}>
                {text.categories[category.slug]}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <AdSlot slot="header-banner" />
        <section className="mt-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[#1d4e89]">{text.explore}</p>
          <h2 className="mt-1 text-xl font-black text-slate-950">{text.browseCategories}</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <Link key={category.slug} href={`/category/${category.slug}`} className={`group rounded-lg border p-4 transition hover:-translate-y-0.5 hover:shadow-sm ${categoryStyles[index]}`}>
                  <span className={`grid h-10 w-10 place-items-center rounded-lg transition group-hover:text-white ${categoryIconStyles[index]}`}>
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-3 text-sm font-bold leading-5 text-slate-900">{text.categories[category.slug]}</h3>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="mt-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-950">{text.popularServices}</h2>
            <Link href="/search" className="flex items-center gap-1 text-sm font-bold text-[#1d4e89]">{text.viewAll} <ArrowRight size={15} /></Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {popular.map((article) => (
              <Link key={article.id} href={`/articles/${article.slug}`} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 font-bold text-slate-800 hover:border-[#93b4d8] hover:bg-blue-50/40">
                <ShieldCheck size={19} className="shrink-0 text-[#1f7a52]" />
                <span className="text-sm">{language === "bn" ? article.title_bn : article.title_en}</span>
              </Link>
            ))}
          </div>
        </section>

        {featured[0] && (
          <section className="mt-10">
            <h2 className="mb-4 text-xl font-black text-slate-950">{text.featuredPosts}</h2>
            <ArticleCard article={featured[0]} featured />
          </section>
        )}

        <section className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div>
            <h2 className="mb-4 text-xl font-black text-slate-950">{text.latestArticles}</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {articles.slice(0, 4).map((article) => <ArticleCard key={article.id} article={article} />)}
            </div>
          </div>
          <aside>
            <h2 className="mb-4 text-lg font-black text-slate-950">{text.trending}</h2>
            <div className="space-y-2">
              {trending.map((article, index) => (
                <Link key={article.id} href={`/articles/${article.slug}`} className="flex gap-3 rounded-lg border border-slate-200 bg-white p-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-blue-50 text-sm font-black text-[#12345b]">{index + 1}</span>
                  <span className="text-sm font-bold leading-5 text-slate-800">{language === "bn" ? article.title_bn : article.title_en}</span>
                </Link>
              ))}
            </div>
            <div className="mt-5"><AdSlot slot="sidebar" /></div>
          </aside>
        </section>
      </div>
    </div>
  );
}
