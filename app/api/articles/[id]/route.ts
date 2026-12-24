import { NextResponse } from "next/server";
import { deleteArticle, getArticleById, updateArticle } from "@/lib/db";
import type { Article } from "@/lib/types";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const article = await getArticleById(id);
  return article ? NextResponse.json(article) : NextResponse.json({ error: "Article not found" }, { status: 404 });
}

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as Article;
    return NextResponse.json(await updateArticle(id, { ...body, updatedAt: new Date().toISOString() }));
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not update article" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    await deleteArticle(id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not delete article" }, { status: 500 });
  }
}
