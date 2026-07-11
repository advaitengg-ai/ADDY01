import type { Metadata } from "next";

import { ArticleCard } from "@/components/article/article-card";
import { searchPublishedArticles } from "@/lib/articles";
import { searchQuerySchema } from "@/schemas/article";

export const metadata: Metadata = {
  title: "Search — Ledger",
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const parsed = searchQuerySchema.safeParse({ q });
  const results = parsed.success ? await searchPublishedArticles(parsed.data.q) : [];

  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">Search</h1>

      <form className="mb-10 flex gap-2">
        <input
          type="text"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search articles…"
          className="border-input bg-background w-full max-w-md rounded-md border px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="submit"
          className="bg-primary text-primary-foreground rounded-md px-4 py-2 text-sm font-medium"
        >
          Search
        </button>
      </form>

      {parsed.success && results.length === 0 && (
        <p className="text-muted-foreground">No articles matched &ldquo;{q}&rdquo;.</p>
      )}

      {results.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </main>
  );
}
