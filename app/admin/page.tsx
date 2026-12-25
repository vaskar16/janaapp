"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Bold, Heading2, Image as ImageIcon, Link as LinkIcon, List, Trash2, Pencil, Plus } from "lucide-react";
import { MarkdownContent } from "@/components/markdown-content";
import { ArticleFileImport } from "@/components/article-file-import";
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
  const [uploadingFeatured, setUploadingFeatured] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const inlineImageInput = useRef<HTMLInputElement>(null);
  const { text } = useLanguage();

  async function loadArticles() {
    const response = await fetch("/api/articles");
    const data: unknown = await response.json();
    if (!response.ok) {
      const error = data as { error?: string };
      throw new Error(error.error || text.saveFailed);
    }
    if (!Array.isArray(data)) throw new Error(text.saveFailed);
    setArticles(data as Article[]);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/articles")
      .then(async (response) => {
        const data: unknown = await response.json();
        if (!response.ok) {
          const error = data as { error?: string };
          throw new Error(error.error || text.saveFailed);
        }
        if (!Array.isArray(data)) throw new Error(text.saveFailed);
        if (active) setArticles(data as Article[]);
      })
      .catch((error: unknown) => {
        if (active) setMessage(error instanceof Error ? error.message : text.saveFailed);
      });
    return () => {
      active = false;
    };
  }, [text.saveFailed]);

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

  async function uploadImage(file: File) {
    const formData = new FormData();
    formData.set("file", file);
    const response = await fetch("/api/uploads/images", { method: "POST", body: formData });
    const data = (await response.json()) as { url?: string; error?: string };
    if (!response.ok || !data.url) throw new Error(data.error || text.imageUploadFailed);
    return data.url;
  }

  async function uploadFeaturedImage(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    setUploadingFeatured(true);
    setMessage("");
    try {
      updateDraft("featuredImage", await uploadImage(file));
      setMessage(text.imageUploaded);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : text.imageUploadFailed);
    } finally {
      setUploadingFeatured(false);
      input.value = "";
    }
  }

  async function uploadInlineImage(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    const field = language === "en" ? "content_en" : "content_bn";
    const altText = file.name.replace(/\.[^.]+$/, "").replace(/[\]\\\r\n]/g, " ");
    setUploadingInline(true);
    setMessage("");
    try {
      const url = await uploadImage(file);
      setDraft((current) => ({ ...current, [field]: `${current[field]}\n![${altText}](${url})\n` }));
      setMessage(text.imageUploaded);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : text.imageUploadFailed);
    } finally {
      setUploadingInline(false);
      input.value = "";
    }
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
          <p className="text-xs font-bold uppercase tracking-widest text-[#1d4e89]">{text.adminTitle}</p>
          <h1 className="mt-1 text-3xl font-black">{text.adminHeading}</h1>
        </div>
        <button
          onClick={() => { setDraft(emptyArticle); setEditing(false); }}
          className="flex h-10 items-center gap-2 rounded-md bg-[#12345b] px-4 text-sm font-bold text-white"
        >
          <Plus size={16} /> {text.newArticle}
        </button>
      </div>

      <ArticleFileImport
        onImported={(imported) => {
          setArticles((current) => [
            ...imported,
            ...current.filter((article) => !imported.some((saved) => saved.slug === article.slug)),
          ]);
        }}
      />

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
            <label className="text-sm font-bold">{text.featuredImage}
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadFeaturedImage} disabled={uploadingFeatured} className="mt-2 block w-full rounded-lg border border-slate-200 p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-2 file:font-semibold file:text-[#12345b]" />
              <span className="mt-1 block text-xs font-normal text-slate-500">{uploadingFeatured ? text.uploadingImage : text.imageRequirements}</span>
              {draft.featuredImage && <img src={draft.featuredImage} alt={text.featuredImage} className="mt-3 h-32 w-full rounded-md border border-slate-200 object-cover" />}
            </label>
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
                <button onClick={() => updateDraft(field, [...draft[field], ""])} className="flex items-center gap-1 text-xs font-bold text-[#1d4e89]"><Plus size={14} /> {text.add}</button>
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
            <button onClick={() => setLanguage("en")} className={`rounded-md px-4 py-2 text-sm font-bold ${language === "en" ? "bg-[#12345b] text-white" : ""}`}>{text.languageEnglish}</button>
            <button onClick={() => setLanguage("bn")} className={`rounded-md px-4 py-2 text-sm font-bold ${language === "bn" ? "bg-[#12345b] text-white" : ""}`}>{text.languageBengali}</button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2 rounded-t-lg border border-slate-200 bg-slate-50 p-2">
            <button onClick={() => insertMarkdown(`\n## ${text.markdownHeadingSample}\n`)} className="grid h-8 w-8 place-items-center rounded border bg-white" title={text.markdownHeading}><Heading2 size={15} /></button>
            <button onClick={() => insertMarkdown("**", "**")} className="grid h-8 w-8 place-items-center rounded border bg-white" title={text.markdownBold}><Bold size={15} /></button>
            <button onClick={() => insertMarkdown(`\n- ${text.markdownListSample}\n`)} className="grid h-8 w-8 place-items-center rounded border bg-white" title={text.markdownList}><List size={15} /></button>
            <button onClick={() => insertMarkdown(`[${text.markdownLinkSample}](https://example.com)`)} className="grid h-8 w-8 place-items-center rounded border bg-white" title={text.markdownLink}><LinkIcon size={15} /></button>
            <button type="button" onClick={() => inlineImageInput.current?.click()} disabled={uploadingInline} className="grid h-8 w-8 place-items-center rounded border bg-white disabled:opacity-50" title={uploadingInline ? text.uploadingImage : text.uploadImage}><ImageIcon size={15} /></button>
          </div>
          <input ref={inlineImageInput} type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadInlineImage} className="hidden" />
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

          <button onClick={saveArticle} className="mt-6 h-12 rounded-md bg-[#12345b] px-6 font-bold text-white hover:bg-[#0b2a4b]">
            {editing ? text.updateArticle : text.createArticle}
          </button>
        </div>
      </div>
    </div>
  );
}
