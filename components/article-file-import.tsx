"use client";

import { useState, type ChangeEvent } from "react";
import type { Article } from "@/lib/types";
import { parseArticleImportFile } from "@/lib/article-import";
import { useLanguage } from "./language-provider";

export function ArticleFileImport({ onImported }: { onImported: (articles: Article[]) => void }) {
  const { text } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setBusy(true);
    setMessage("");
    setFailed(false);
    try {
      const articles = parseArticleImportFile(file.name, await file.text());
      const response = await fetch("/api/articles/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articles }),
      });
      const result = (await response.json()) as { error?: string; articles?: Article[] };
      if (!response.ok) throw new Error(result.error || text.importFailed);
      if (!result.articles) throw new Error(text.importFailed);

      onImported(result.articles);
      setMessage(`${result.articles.length} ${text.importSuccess}`);
    } catch (error) {
      setFailed(true);
      setMessage(error instanceof Error ? error.message : text.importFailed);
    } finally {
      setBusy(false);
      input.value = "";
    }
  }

  return (
    <section className="mt-6 rounded-lg border border-slate-200 bg-white p-4">
      <label className="block text-sm font-bold text-slate-800">
        {text.importArticles}
        <input
          type="file"
          accept=".json,.md,.markdown,application/json,text/markdown"
          onChange={importFile}
          disabled={busy}
          className="mt-2 block w-full rounded-md border border-slate-200 p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-[#12345b]"
        />
      </label>
      <p className="mt-2 text-xs leading-5 text-slate-500">{busy ? text.importingArticles : text.fileImportHelp}</p>
      {message && (
        <p className={`mt-3 text-sm font-semibold ${failed ? "text-red-700" : "text-emerald-700"}`} role={failed ? "alert" : "status"}>
          {message}
        </p>
      )}
    </section>
  );
}
