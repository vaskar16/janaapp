import { getArticles } from "@/lib/db";
import { SearchResults } from "@/components/search-results";

export const instant = false;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const params = await searchParams;
  const articles = await getArticles();
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <SearchResults articles={articles} initialQuery={params.q || ""} initialCategory={params.category || ""} />
    </div>
  );
}
