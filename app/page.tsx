import { getArticles } from "@/lib/db";
import { HomeContent } from "@/components/home-content";

export const instant = false;

export default async function Home() {
  const articles = await getArticles();
  return <HomeContent articles={articles} />;
}
