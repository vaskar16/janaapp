"use client";

import Link from "next/link";
import { Search, Menu, X, Landmark } from "lucide-react";
import { useState } from "react";
import { categories } from "@/lib/categories";
import { useLanguage } from "./language-provider";

export function Header() {
  const [open, setOpen] = useState(false);
  const { language, setLanguage, text } = useLanguage();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white shadow-[0_2px_12px_rgba(18,52,91,0.08)]">
      <div aria-hidden="true" className="h-[3px] bg-[#ff9966]" />
      <div className="bg-[#12345b] text-white">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 text-[11px] font-semibold">
          <span>{text.brandSubtitle}</span>
          <span className="hidden sm:inline">Bengali | English</span>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between gap-3">
          <Link href="/" className="flex min-w-fit items-center gap-2">
            <span className="grid h-10 w-10 place-items-center rounded-md border border-[#12345b] bg-[#12345b] text-white"><Landmark size={21} /></span>
            <span>
              <strong className="block text-base leading-5 text-[#12345b]">{text.brand}</strong>
              <span className="text-[10px] font-medium text-slate-500">{text.brandSubtitle}</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <div className="hidden rounded-md border border-slate-200 bg-slate-50 p-1 text-xs font-bold sm:flex">
              <button
                onClick={() => setLanguage("bn")}
                className={`rounded px-2 py-1.5 ${language === "bn" ? "bg-[#12345b] text-white" : "text-slate-600"}`}
              >
                {text.languageBengali}
              </button>
              <button
                onClick={() => setLanguage("en")}
                className={`rounded px-2 py-1.5 ${language === "en" ? "bg-[#12345b] text-white" : "text-slate-600"}`}
              >
                {text.languageEnglish}
              </button>
            </div>
            <Link
              href="/search"
              aria-label={text.searchAria}
              className="grid h-9 w-9 place-items-center rounded-md border border-slate-300 text-[#12345b] hover:bg-blue-50"
            >
              <Search size={18} />
            </Link>
            <button
              aria-label={text.menuAria}
              onClick={() => setOpen((value) => !value)}
              className="grid h-9 w-9 place-items-center rounded-md border border-slate-300 text-[#12345b] lg:hidden"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <nav className="hidden h-11 items-center justify-between border-t border-slate-200 lg:flex">
          <Link href="/" className="border-b-2 border-[#12345b] py-3 text-sm font-bold text-[#12345b]">{text.home}</Link>
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={`/category/${category.slug}`}
              className="px-2 py-3 text-sm font-semibold text-slate-600 hover:text-[#12345b]"
            >
              {text.categories[category.slug]}
            </Link>
          ))}
        </nav>

        {open && (
          <nav className="grid grid-cols-1 gap-1 border-t border-slate-200 py-3 sm:grid-cols-2 lg:hidden">
            <div className="col-span-full mb-2 flex rounded-md border border-slate-200 p-1 text-xs font-bold sm:hidden">
              <button onClick={() => setLanguage("bn")} className={`flex-1 rounded px-3 py-2 ${language === "bn" ? "bg-[#12345b] text-white" : "text-slate-600"}`}>{text.languageBengali}</button>
              <button onClick={() => setLanguage("en")} className={`flex-1 rounded px-3 py-2 ${language === "en" ? "bg-[#12345b] text-white" : "text-slate-600"}`}>{text.languageEnglish}</button>
            </div>
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                onClick={() => setOpen(false)}
                className="rounded-md bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700"
              >
                {text.categories[category.slug]}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
