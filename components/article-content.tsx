"use client";

import { CheckCircle2 } from "lucide-react";
import type { Article } from "@/lib/types";
import { MarkdownContent } from "./markdown-content";
import { useLanguage } from "./language-provider";

export function ArticleContent({ article }: { article: Article }) {
  const { language, text } = useLanguage();

  return (
    <div>
      <div className="mb-7 rounded-lg border border-amber-200 border-l-4 border-l-amber-500 bg-amber-50 p-5">
        <h2 className="font-bold text-amber-900">{text.importantInformation}</h2>
        <p className="mt-2 text-sm leading-6 text-amber-950">{article.importantInfo}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="rounded-xl border border-slate-200 p-5">
          <h2 className="font-bold text-slate-950">{text.eligibility}</h2>
          <ul className="mt-3 space-y-2">
            {article.eligibility.map((item) => (
              <li key={item} className="flex gap-2 text-sm leading-6 text-slate-600">
                <CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-600" />
                {item}
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-xl border border-slate-200 p-5">
          <h2 className="font-bold text-slate-950">{text.requiredDocuments}</h2>
          <ul className="mt-3 space-y-2">
            {article.requiredDocuments.length ? article.requiredDocuments.map((item) => (
              <li key={item} className="flex gap-2 text-sm leading-6 text-slate-600">
                <CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-600" />
                {item}
              </li>
            )) : <li className="text-sm text-slate-500">{text.noDocuments}</li>}
          </ul>
        </section>
      </div>

      <div className="prose prose-slate mt-8 max-w-none prose-headings:text-slate-950 prose-a:text-[#1d4e89]">
        <MarkdownContent content={language === "bn" ? article.content_bn : article.content_en} />
      </div>
    </div>
  );
}
