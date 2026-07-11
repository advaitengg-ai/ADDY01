import type { Metadata } from "next";
import Link from "next/link";

import { ArticleCard } from "@/components/article/article-card";
import { listPublishedArticles } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Articles — Ledger",
};

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam ?? "1") || 1);
  const { articles, page: currentPage, pageCount } = await listPublishedArticles({ page });

  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">Articles</h1>

      {articles.length === 0 ? (
        <p className="text-muted-foreground">No published articles yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}

      {pageCount > 1 && (
        <nav className="mt-10 flex justify-center gap-4 text-sm">
          {currentPage > 1 && (
            <Link href={`/articles?page=${currentPage - 1}`} className="underline">
              Previous
            </Link>
          )}
          <span className="text-muted-foreground">
            Page {currentPage} of {pageCount}
          </span>
          {currentPage < pageCount && (
            <Link href={`/articles?page=${currentPage + 1}`} className="underline">
              Next
            </Link>
          )}
        </nav>
      )}
    </main>
  );
}
