import type { Article, ArticleCategory } from "./types";

const articleCategories = [
  "government-services",
  "west-bengal-services",
  "mobile-tips",
  "government-schemes",
  "ai-tools",
  "cyber-awareness",
] as const satisfies readonly ArticleCategory[];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readString(record: Record<string, unknown>, key: string, fallback = "") {
  const value = record[key];
  if (value === undefined) return fallback;
  if (typeof value !== "string") throw new Error(`${key} must be a string.`);
  return value;
}

function readStringArray(record: Record<string, unknown>, key: string): string[] {
  const value = record[key];
  if (value === undefined) return [];
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    throw new Error(`${key} must be an array of strings.`);
  }
  return value;
}

function readBoolean(record: Record<string, unknown>, key: string): boolean {
  const value = record[key];
  if (value === undefined) return false;
  if (typeof value !== "boolean") throw new Error(`${key} must be a boolean.`);
  return value;
}

export function normalizeImportedArticle(value: unknown, markdownContent?: string): Article {
  if (!isRecord(value)) throw new Error("Each article must be a JSON object.");

  const slug = readString(value, "slug").trim();
  const titleEn = readString(value, "title_en").trim();
  const category = articleCategories.find((item) => item === value.category);
  if (!slug || !titleEn) throw new Error("Every article needs a slug and title_en.");
  if (!category) throw new Error(`Article "${slug}" has an invalid category.`);

  const now = new Date().toISOString();
  const views = value.views === undefined ? 0 : value.views;
  if (typeof views !== "number" || !Number.isFinite(views) || views < 0) {
    throw new Error(`Article "${slug}" has an invalid views value.`);
  }

  return {
    id: "",
    slug,
    title_en: titleEn,
    title_bn: readString(value, "title_bn"),
    excerpt_en: readString(value, "excerpt_en"),
    excerpt_bn: readString(value, "excerpt_bn"),
    category,
    featuredImage: readString(value, "featuredImage"),
    content_en: markdownContent ?? readString(value, "content_en"),
    content_bn: markdownContent === undefined ? readString(value, "content_bn") : "",
    requiredDocuments: readStringArray(value, "requiredDocuments"),
    eligibility: readStringArray(value, "eligibility"),
    importantInfo: readString(value, "importantInfo"),
    officialPortalUrl: readString(value, "officialPortalUrl"),
    officialPortalLabel: readString(value, "officialPortalLabel"),
    youtubeVideoUrl: readString(value, "youtubeVideoUrl") || undefined,
    tags: readStringArray(value, "tags"),
    isFeatured: readBoolean(value, "isFeatured"),
    isTrending: readBoolean(value, "isTrending"),
    isPopularService: readBoolean(value, "isPopularService"),
    views,
    createdAt: readString(value, "createdAt", now),
    updatedAt: readString(value, "updatedAt", now),
  };
}

export function parseArticleImportFile(fileName: string, contents: string): Article[] {
  const extension = fileName.toLowerCase().split(".").pop();
  if (extension === "json") {
    const parsed: unknown = JSON.parse(contents);
    const items = Array.isArray(parsed) ? parsed : [parsed];
    if (items.length === 0) throw new Error("The JSON file contains no articles.");
    return items.map((item) => normalizeImportedArticle(item));
  }

  if (extension === "md" || extension === "markdown") {
    const match = contents.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*(?:\r?\n)?([\s\S]*)$/);
    if (!match) throw new Error("Markdown files need JSON metadata between opening and closing --- lines.");
    const metadata: unknown = JSON.parse(match[1]);
    return [normalizeImportedArticle(metadata, match[2].trim())];
  }

  throw new Error("Choose a .json, .md, or .markdown file.");
}
