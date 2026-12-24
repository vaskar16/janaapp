import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticleBySlug, getArticles } from "@/lib/db";
import { ArticleDetailContent } from "@/components/article-detail-content";
import uiTexts from "@/config/ui-texts.json";

export const instant = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: uiTexts.bn.articleNotFound };
  return {
    title: article.title_bn || article.title_en,
    description: article.excerpt_bn || article.excerpt_en,
    openGraph: {
      title: article.title_bn || article.title_en,
      description: article.excerpt_bn || article.excerpt_en,
      images: [{ url: article.featuredImage }],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: article.title_bn || article.title_en,
      description: article.excerpt_bn || article.excerpt_en,
      images: [article.featuredImage],
    },
  };
}

function getYouTubeEmbed(url?: string) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    let id = parsed.searchParams.get("v");
    if (!id && parsed.hostname.includes("youtu.be")) id = parsed.pathname.slice(1);
    return id ? `https://www.youtube.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();
  const articles = await getArticles();
  const related = articles.filter((item) => item.category === article.category && item.slug !== article.slug).slice(0, 3);
  const embedUrl = getYouTubeEmbed(article.youtubeVideoUrl);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title_en,
    description: article.excerpt_en,
    image: article.featuredImage,
    datePublished: article.createdAt,
    dateModified: article.updatedAt,
  };
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: article.title_en,
    description: article.excerpt_en,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <ArticleDetailContent article={article} related={related} embedUrl={embedUrl} />
    </>
  );
}
