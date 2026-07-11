import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";

import { Badge } from "@/components/ui/badge";
import { Paywall } from "@/components/article/paywall";
import { getPublishedArticleBySlug, listPublishedSlugs } from "@/lib/articles";
import { readArticleFile } from "@/lib/mdx";
import { CATEGORY_LABELS } from "@/schemas/article";

export async function generateStaticParams() {
  const slugs = await listPublishedSlugs();
  return slugs.map((slug) => ({ slug }));
}

async function loadArticle(slug: string) {
  const article = await getPublishedArticleBySlug(slug);
  if (!article) return null;
  const { body } = await readArticleFile(article.contentPath);
  return { article, body };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const loaded = await loadArticle(slug);
  if (!loaded) return {};
  return {
    title: `${loaded.article.title} — Ledger`,
    description: loaded.article.excerpt,
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loaded = await loadArticle(slug);
  if (!loaded) notFound();

  const { article, body } = loaded;

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <header className="mb-8 flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <Badge variant="secondary">{CATEGORY_LABELS[article.category]}</Badge>
          {article.isPremium && <Badge variant="premium">Premium</Badge>}
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          {article.title}
        </h1>
        <p className="text-muted-foreground text-sm">
          {article.author?.name ? `${article.author.name} · ` : ""}
          {article.readingTimeMin} min read
          {article.publishedAt
            ? ` · ${article.publishedAt.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" })}`
            : ""}
        </p>
      </header>

      {article.isPremium ? (
        <Paywall excerpt={article.excerpt} />
      ) : (
        <div className="prose dark:prose-invert max-w-none">
          <MDXRemote source={body} />
        </div>
      )}
    </main>
  );
}
