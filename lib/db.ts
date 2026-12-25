import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Article } from "./types";

let publicSupabase: SupabaseClient | null = null;
let adminSupabase: SupabaseClient | null = null;
const articleImageBucket = "article-images";

function getSupabaseBaseUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  if (!configuredUrl) return null;
  return configuredUrl.replace(/\/+$/, "").replace(/\/rest\/v1$/i, "").replace(/\/+$/, "");
}

function getPublicSupabase(): SupabaseClient {
  const url = getSupabaseBaseUrl();
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase article reads require NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    );
  }
  if (!publicSupabase) {
    publicSupabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return publicSupabase;
}

function getAdminSupabase() {
  const url = getSupabaseBaseUrl();
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error(
      "Supabase article writes require NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY.",
    );
  }
  if (!adminSupabase) {
    adminSupabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return adminSupabase;
}

export async function getArticles(): Promise<Article[]> {
  const client = getPublicSupabase();
  const { data, error } = await client
    .from("articles")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data || []).map(mapSupabaseArticle);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const client = getPublicSupabase();
  const { data, error } = await client.from("articles").select("*").eq("slug", slug).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapSupabaseArticle(data);
}

export async function getArticleById(id: string): Promise<Article | null> {
  const client = getPublicSupabase();
  const { data, error } = await client.from("articles").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapSupabaseArticle(data);
}

export async function createArticle(article: Article): Promise<Article> {
  const client = getAdminSupabase();
  const { data, error } = await client.from("articles").insert(mapArticleForSupabase(article)).select("*").single();
  if (error) throw error;
  return mapSupabaseArticle(data);
}

export async function importArticles(articles: Article[]): Promise<Article[]> {
  const client = getAdminSupabase();
  const rows = articles.map((article) => ({
    ...mapArticleForSupabase(article),
    updated_at: new Date().toISOString(),
  }));
  const { data, error } = await client
    .from("articles")
    .upsert(rows, { onConflict: "slug" })
    .select("*");
  if (error) throw error;
  return (data || []).map(mapSupabaseArticle);
}

export async function uploadArticleImage(file: File, extension: string): Promise<string> {
  const client = getAdminSupabase();
  const path = `${crypto.randomUUID()}.${extension}`;
  const { data, error } = await client.storage.from(articleImageBucket).upload(path, file, {
    cacheControl: "31536000",
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;

  return client.storage.from(articleImageBucket).getPublicUrl(data.path).data.publicUrl;
}

export async function updateArticle(id: string, article: Article): Promise<Article> {
  const client = getAdminSupabase();
  const { data, error } = await client
    .from("articles")
    .update(mapArticleForSupabase(article))
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw error;
  return mapSupabaseArticle(data);
}

export async function deleteArticle(id: string): Promise<void> {
  const client = getAdminSupabase();
  const { error } = await client.from("articles").delete().eq("id", id);
  if (error) throw error;
}

function mapSupabaseArticle(row: Record<string, unknown>): Article {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title_en: String(row.title_en),
    title_bn: String(row.title_bn),
    excerpt_en: String(row.excerpt_en),
    excerpt_bn: String(row.excerpt_bn),
    category: row.category as Article["category"],
    featuredImage: String(row.featured_image),
    content_en: String(row.content_en),
    content_bn: String(row.content_bn),
    requiredDocuments: (row.required_documents as string[]) || [],
    eligibility: (row.eligibility as string[]) || [],
    importantInfo: String(row.important_info || ""),
    officialPortalUrl: String(row.official_portal_url),
    officialPortalLabel: String(row.official_portal_label),
    youtubeVideoUrl: row.youtube_video_url ? String(row.youtube_video_url) : undefined,
    tags: (row.tags as string[]) || [],
    isFeatured: Boolean(row.is_featured),
    isTrending: Boolean(row.is_trending),
    isPopularService: Boolean(row.is_popular_service),
    views: Number(row.views || 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapArticleForSupabase(article: Article) {
  return {
    slug: article.slug,
    title_en: article.title_en,
    title_bn: article.title_bn,
    excerpt_en: article.excerpt_en,
    excerpt_bn: article.excerpt_bn,
    category: article.category,
    featured_image: article.featuredImage,
    content_en: article.content_en,
    content_bn: article.content_bn,
    required_documents: article.requiredDocuments,
    eligibility: article.eligibility,
    important_info: article.importantInfo,
    official_portal_url: article.officialPortalUrl,
    official_portal_label: article.officialPortalLabel,
    youtube_video_url: article.youtubeVideoUrl,
    tags: article.tags,
    is_featured: article.isFeatured,
    is_trending: article.isTrending,
    is_popular_service: article.isPopularService,
    views: article.views,
  };
}
