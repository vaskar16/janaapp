import { NextResponse } from "next/server";
import { importArticles } from "@/lib/db";
import { normalizeImportedArticle } from "@/lib/article-import";
import type { Article } from "@/lib/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  if (!isRecord(body) || !Array.isArray(body.articles) || body.articles.length === 0) {
    return NextResponse.json({ error: "Provide a non-empty articles array." }, { status: 400 });
  }

  let articles: Article[];
  try {
    articles = body.articles.map((item) => normalizeImportedArticle(item));
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid article data." },
      { status: 400 },
    );
  }

  const slugs = articles.map((article) => article.slug);
  if (new Set(slugs).size !== slugs.length) {
    return NextResponse.json({ error: "The import contains duplicate article slugs." }, { status: 400 });
  }

  try {
    const savedArticles = await importArticles(articles);
    return NextResponse.json({ articles: savedArticles });
  } catch (error) {
    console.error("POST /api/articles/import failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not import articles." },
      { status: 500 },
    );
  }
}
