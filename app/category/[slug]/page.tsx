import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticles } from "@/lib/db";
import { getCategory } from "@/lib/categories";
import { CategoryContent } from "@/components/category-content";
import type { ArticleCategory } from "@/lib/types";
import uiTexts from "@/config/ui-texts.json";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) return { title: uiTexts.bn.categoryNotFound };
  return {
    title: uiTexts.bn.categories[category.slug],
    description: uiTexts.bn.categoryDescriptions[category.slug],
    openGraph: {
      title: uiTexts.bn.categories[category.slug],
      description: uiTexts.bn.categoryDescriptions[category.slug],
      type: "website",
    },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const articles = await getArticles();
  const categoryArticles = articles.filter((article) => article.category === slug);
  return <CategoryContent slug={category.slug as ArticleCategory} articles={categoryArticles} />;
}
