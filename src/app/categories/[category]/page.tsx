import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ArticleCard } from "@/components/article/article-card";
import { listPublishedArticles } from "@/lib/articles";
import { CATEGORY_LABELS, CATEGORY_VALUES, categoryToSlug, slugToCategory } from "@/schemas/article";

export function generateStaticParams() {
  return CATEGORY_VALUES.map((category) => ({ category: categoryToSlug(category) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const category = slugToCategory(categorySlug);
  if (!category) return {};
  return { title: `${CATEGORY_LABELS[category]} — Ledger` };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categorySlug } = await params;
  const category = slugToCategory(categorySlug);
  if (!category) notFound();

  const { articles } = await listPublishedArticles({ category });

  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">
        {CATEGORY_LABELS[category]}
      </h1>

      {articles.length === 0 ? (
        <p className="text-muted-foreground">No published articles in this category yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </main>
  );
}
