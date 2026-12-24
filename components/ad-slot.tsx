"use client";

import { useLanguage } from "./language-provider";

export function AdSlot({ slot }: { slot: "header-banner" | "in-article" | "sidebar" }) {
  const { text } = useLanguage();
  const heights = {
    "header-banner": "min-h-24",
    "in-article": "min-h-28",
    sidebar: "min-h-64",
  };

  return (
    <aside
      aria-label={text.advertisement}
      className={`${heights[slot]} flex items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-xs font-semibold uppercase tracking-widest text-slate-400`}
    >
      {text.advertisement}
    </aside>
  );
}
