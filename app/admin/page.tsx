"use client";

import { useEffect, useState } from "react";
import { Bold, Heading2, Image as ImageIcon, Link as LinkIcon, List, Trash2, Pencil, Plus } from "lucide-react";
import { MarkdownContent } from "@/components/markdown-content";
import { categories } from "@/lib/categories";
import type { Article, ArticleCategory } from "@/lib/types";
import { useLanguage } from "@/components/language-provider";

const emptyArticle: Article = {
  id: "",
  slug: "",
  title_en: "",
  title_bn: "",
  excerpt_en: "",
  excerpt_bn: "",
  category: "government-services",
  featuredImage: "",
  content_en: "",
  content_bn: "",
  requiredDocuments: [],
  eligibility: [],
  importantInfo: "",
  officialPortalUrl: "",
  officialPortalLabel: "",
  youtubeVideoUrl: "",
  tags: [],
  isFeatured: false,
  isTrending: false,
  isPopularService: false,
  views: 0,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export default function AdminPage() {
  // TODO: Add authentication middleware later
  const [articles, setArticles] = useState<Article[]>([]);
  const [draft, setDraft] = useState<Article>(emptyArticle);
  const [editing, setEditing] = useState(false);
  const [language, setLanguage] = useState<"en" | "bn">("bn");
  const [message, setMessage] = useState("");
  const { text } = useLanguage();

  async function loadArticles() {
    const response = await fetch("/api/articles");
    setArticles(await response.json());
  }

  useEffect(() => { loadArticles(); }, []);

  function updateDraft(field: keyof Article, value: unknown) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function updateList(field: "requiredDocuments" | "eligibility", index: number, value: string) {
    setDraft((current) => {
      const list = [...current[field]];
      list[index] = value;
      return { ...current, [field]: list };
    });
  }

  function insertMarkdown(before: string, after = "") {
    const field = language === "en" ? "content_en" : "content_bn";
    updateDraft(field, `${draft[field]}${before}${after}`);
  }

  async function saveArticle() {
    setMessage("");
    if (!draft.slug || !draft.title_en) {
      setMessage(text.requiredFields);
      return;
    }
    const method = editing ? "PUT" : "POST";
    const url = editing ? `/api/articles/${draft.id}` : "/api/articles";
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...draft,
        tags: typeof draft.tags === "string" ? String(draft.tags).split(",").map((tag) => tag.trim()).filter(Boolean) : draft.tags,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error || text.saveFailed);
      return;
    }
    setEditing(false);
    setDraft(emptyArticle);
    setMessage(editing ? text.articleUpdated : text.articleCreated);
    await loadArticles();
  }

  async function deleteArticle(id: string) {
    if (!window.confirm(text.deleteConfirm)) return;
    const response = await fetch(`/api/articles/${id}`, { method: "DELETE" });
    const data = await response.json();
    if (!response.ok) setMessage(data.error || text.deleteFailed);
    else await loadArticles();
  }

  function editArticle(article: Article) {
    setDraft({ ...article, tags: article.tags });
    setEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-rose-700">{text.adminTitle}</p>
          <h1 className="mt-1 text-3xl font-black">{text.adminHeading}</h1>
        </div>
        <button
          onClick={() => { setDraft(emptyArticle); setEditing(false); }}
          className="flex h-10 items-center gap-2 rounded-lg bg-rose-700 px-4 text-sm font-bold text-white"
        >
          <Plus size={16} /> {text.newArticle}
        </button>
      </div>

      {message && <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{message}</div>}

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-3">
          <h2 className="px-2 py-2 font-black">{text.publishedArticles}</h2>
          <div className="mt-2 space-y-2">
            {articles.map((article) => (
              <div key={article.id} className="rounded-lg border border-slate-100 p-3">
                <p className="line-clamp-2 text-sm font-bold text-slate-800">{article.title_en}</p>
                <div className="mt-3 flex gap-2">
                  <button onClick={() => editArticle(article)} className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs font-bold">
                    <Pencil size={12} /> {text.edit}
                  </button>
                  <button onClick={() => deleteArticle(article.id)} className="flex items-center gap-1 rounded-md bg-red-50 px-2 py-1 text-xs font-bold text-red-700">
                    <Trash2 size={12} /> {text.delete}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-bold">{text.englishTitle}<input value={draft.title_en} onChange={(e) => updateDraft("title_en", e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
            <label className="text-sm font-bold">{text.bengaliTitle}<input value={draft.title_bn} onChange={(e) => updateDraft("title_bn", e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
            <label className="text-sm font-bold">{text.slug}<input value={draft.slug} onChange={(e) => updateDraft("slug", e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
            <label className="text-sm font-bold">{text.category}
              <select value={draft.category} onChange={(e) => updateDraft("category", e.target.value as ArticleCategory)} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3">
                {categories.map((category) => <option key={category.slug} value={category.slug}>{text.categories[category.slug]}</option>)}
              </select>
            </label>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="text-sm font-bold">{text.englishExcerpt}<textarea value={draft.excerpt_en} onChange={(e) => updateDraft("excerpt_en", e.target.value)} className="mt-2 min-h-24 w-full rounded-lg border border-slate-200 p-3" /></label>
            <label className="text-sm font-bold">{text.bengaliExcerpt}<textarea value={draft.excerpt_bn} onChange={(e) => updateDraft("excerpt_bn", e.target.value)} className="mt-2 min-h-24 w-full rounded-lg border border-slate-200 p-3" /></label>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="text-sm font-bold">{text.featuredImageUrl}<input value={draft.featuredImage} onChange={(e) => updateDraft("featuredImage", e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
            <label className="text-sm font-bold">{text.officialPortalUrl}<input value={draft.officialPortalUrl} onChange={(e) => updateDraft("officialPortalUrl", e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
            <label className="text-sm font-bold">{text.officialPortalLabel}<input value={draft.officialPortalLabel} onChange={(e) => updateDraft("officialPortalLabel", e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
            <label className="text-sm font-bold">{text.youtubeUrl}<input value={draft.youtubeVideoUrl || ""} onChange={(e) => updateDraft("youtubeVideoUrl", e.target.value)} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>
          </div>

          <label className="mt-5 block text-sm font-bold">{text.importantInformation}<textarea value={draft.importantInfo} onChange={(e) => updateDraft("importantInfo", e.target.value)} className="mt-2 min-h-20 w-full rounded-lg border border-slate-200 p-3" /></label>
          <label className="mt-4 block text-sm font-bold">{text.tagsCommaSeparated}<input value={draft.tags.join(",")} onChange={(e) => updateDraft("tags", e.target.value.split(","))} className="mt-2 h-11 w-full rounded-lg border border-slate-200 px-3" /></label>

          {(["requiredDocuments", "eligibility"] as const).map((field) => (
            <div key={field} className="mt-5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-bold">{field === "requiredDocuments" ? text.requiredDocuments : text.eligibility}</label>
                <button onClick={() => updateDraft(field, [...draft[field], ""])} className="flex items-center gap-1 text-xs font-bold text-rose-700"><Plus size={14} /> {text.add}</button>
              </div>
              <div className="mt-2 space-y-2">
                {draft[field].map((item, index) => (
                  <div key={index} className="flex gap-2">
                    <input value={item} onChange={(e) => updateList(field, index, e.target.value)} className="h-10 flex-1 rounded-lg border border-slate-200 px-3" />
                    <button onClick={() => updateDraft(field, draft[field].filter((_, itemIndex) => itemIndex !== index))} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-200 text-red-600"><Trash2 size={15} /></button>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="mt-6 flex rounded-lg border border-slate-200 p-1">
            <button onClick={() => setLanguage("en")} className={`rounded-md px-4 py-2 text-sm font-bold ${language === "en" ? "bg-rose-700 text-white" : ""}`}>{text.languageEnglish}</button>
            <button onClick={() => setLanguage("bn")} className={`rounded-md px-4 py-2 text-sm font-bold ${language === "bn" ? "bg-rose-700 text-white" : ""}`}>{text.languageBengali}</button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2 rounded-t-lg border border-slate-200 bg-slate-50 p-2">
            <button onClick={() => insertMarkdown(`\n## ${text.markdownHeadingSample}\n`)} className="grid h-8 w-8 place-items-center rounded border bg-white" title={text.markdownHeading}><Heading2 size={15} /></button>
            <button onClick={() => insertMarkdown("**", "**")} className="grid h-8 w-8 place-items-center rounded border bg-white" title={text.markdownBold}><Bold size={15} /></button>
            <button onClick={() => insertMarkdown(`\n- ${text.markdownListSample}\n`)} className="grid h-8 w-8 place-items-center rounded border bg-white" title={text.markdownList}><List size={15} /></button>
            <button onClick={() => insertMarkdown(`[${text.markdownLinkSample}](https://example.com)`)} className="grid h-8 w-8 place-items-center rounded border bg-white" title={text.markdownLink}><LinkIcon size={15} /></button>
            <button onClick={() => insertMarkdown(`\n![${text.markdownImageSample}](https://example.com/image.jpg)\n`)} className="grid h-8 w-8 place-items-center rounded border bg-white" title={text.markdownImage}><ImageIcon size={15} /></button>
          </div>
          <div className="grid md:grid-cols-2">
            <textarea
              value={language === "en" ? draft.content_en : draft.content_bn}
              onChange={(e) => updateDraft(language === "en" ? "content_en" : "content_bn", e.target.value)}
              className="min-h-96 w-full border border-t-0 border-slate-200 p-4 outline-none"
            />
            <div className="prose prose-slate min-h-96 max-w-none border border-l-0 border-t-0 border-slate-200 p-4 prose-headings:text-slate-950">
              <MarkdownContent content={language === "en" ? draft.content_en : draft.content_bn} />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-5">
            {(["isFeatured", "isTrending", "isPopularService"] as const).map((field) => (
              <label key={field} className="flex items-center gap-2 text-sm font-bold">
                <input type="checkbox" checked={draft[field]} onChange={(e) => updateDraft(field, e.target.checked)} />
                {field === "isFeatured" ? text.featured : field === "isTrending" ? text.trending : text.popularService}
              </label>
            ))}
          </div>

          <button onClick={saveArticle} className="mt-6 h-12 rounded-lg bg-rose-700 px-6 font-bold text-white hover:bg-rose-800">
            {editing ? text.updateArticle : text.createArticle}
          </button>
        </div>
      </div>
    </div>
  );
}
