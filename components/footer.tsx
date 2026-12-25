"use client";

import Link from "next/link";
import { categories } from "@/lib/categories";
import { AtSign, Play, Share2 } from "lucide-react";
import { useLanguage } from "./language-provider";

export function Footer() {
  const { text } = useLanguage();

  return (
    <footer className="mt-16 border-t-4 border-[#ff9966] bg-[#102a46] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 text-white">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-[#1d4e89] font-black text-white">জ</span>
            <strong>{text.brand}</strong>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-400">
            {text.footerDescription}
          </p>
        </div>
        <div>
          <h3 className="font-bold text-white">{text.footerCategories}</h3>
          <div className="mt-4 space-y-2">
            {categories.map((category) => (
              <Link key={category.slug} href={`/category/${category.slug}`} className="block text-sm hover:text-white">
                {text.categories[category.slug]}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-bold text-white">{text.footerQuickLinks}</h3>
          <div className="mt-4 space-y-2 text-sm">
            <Link className="block hover:text-white" href="/search">{text.searchGuides}</Link>
            <Link className="block hover:text-white" href="/admin">{text.adminDashboard}</Link>
            <Link className="block hover:text-white" href="/sitemap.xml">{text.sitemap}</Link>
          </div>
        </div>
        <div>
          <h3 className="font-bold text-white">{text.followUs}</h3>
          <div className="mt-4 flex gap-2">
            {[AtSign, Play, Share2].map((Icon, index) => (
              <a key={index} href="#" aria-label={text.socialLabel} className="grid h-9 w-9 place-items-center rounded-md border border-slate-600 text-slate-200 hover:border-blue-300 hover:text-white">
                <Icon size={16} />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-slate-800">
        <div className="mx-auto max-w-7xl px-4 py-5 text-xs leading-5 text-slate-400">
          <strong className="text-slate-300">{text.disclaimerTitle}</strong> {text.disclaimer}
        </div>
      </div>
    </footer>
  );
}
