import { NextResponse } from "next/server";
import { createArticle, getArticles } from "@/lib/db";
import type { Article } from "@/lib/types";

export async function GET() {
  try {
    return NextResponse.json(await getArticles());
  } catch (error) {
    console.error("GET /api/articles failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Could not load articles" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Article;
    if (!body.slug || !body.title_en || !body.category) {
      return NextResponse.json({ error: "slug, title_en and category are required" }, { status: 400 });
    }
    const article = await createArticle({
      ...body,
      id: body.id || crypto.randomUUID(),
      views: body.views || 0,
      createdAt: body.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    return NextResponse.json(article, { status: 201 });
  } catch (error) {
    console.error("POST /api/articles failed:", error);
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not create article" }, { status: 500 });
  }
}
