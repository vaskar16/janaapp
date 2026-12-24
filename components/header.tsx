"use client";

import Link from "next/link";
import { Search, Menu, X } from "lucide-react";
import { useState } from "react";
import { categories } from "@/lib/categories";
import { useLanguage } from "./language-provider";

export function Header() {
  const [open, setOpen] = useState(false);
  const { language, setLanguage, text } = useLanguage();

  return (
    <header className="sticky top-0 z-50 border-b border-rose-100 bg-white/95 shadow-[0_2px_12px_rgba(74,31,38,0.05)] backdrop-blur">
      <div aria-hidden="true" className="h-[3px] bg-gradient-to-r from-rose-900 via-rose-500 to-rose-200" />
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-14 items-center justify-between gap-3">
          <Link href="/" className="flex min-w-fit items-center gap-2">
            <span className="grid h-8 w-8 place-items-center rounded-md bg-rose-700 text-base font-black text-white">জ</span>
            <span>
              <strong className="block text-sm leading-4 text-slate-950">{text.brand}</strong>
              <span className="text-[10px] font-medium text-slate-500">{text.brandSubtitle}</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-5 lg:flex">
            {categories.slice(0, 5).map((category) => (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                className="text-xs font-semibold text-slate-600 hover:text-rose-700"
              >
                {text.categories[category.slug]}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-slate-200 p-1 text-xs font-bold">
              <button
                onClick={() => setLanguage("bn")}
                className={`rounded px-2 py-1 ${language === "bn" ? "bg-rose-700 text-white" : "text-slate-600"}`}
              >
                {text.languageBengali}
              </button>
              <button
                onClick={() => setLanguage("en")}
                className={`rounded px-2 py-1 ${language === "en" ? "bg-rose-700 text-white" : "text-slate-600"}`}
              >
                {text.languageEnglish}
              </button>
            </div>
            <Link
              href="/search"
              aria-label={text.searchAria}
              className="grid h-8 w-8 place-items-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              <Search size={18} />
            </Link>
            <button
              aria-label={text.menuAria}
              onClick={() => setOpen((value) => !value)}
              className="grid h-8 w-8 place-items-center rounded-md border border-slate-200 lg:hidden"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {open && (
          <nav className="grid grid-cols-2 gap-2 border-t border-slate-100 py-3 lg:hidden">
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
