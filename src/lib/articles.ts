import type { Category } from "@prisma/client";

import { prisma } from "@/lib/prisma";

const PAGE_SIZE = 12;

export async function listPublishedArticles(options: {
  category?: Category;
  page?: number;
} = {}) {
  const page = Math.max(1, options.page ?? 1);

  const where = {
    status: "PUBLISHED" as const,
    ...(options.category ? { category: options.category } : {}),
  };

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { author: { select: { name: true } } },
    }),
    prisma.article.count({ where }),
  ]);

  return { articles, total, page, pageSize: PAGE_SIZE, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getPublishedArticleBySlug(slug: string) {
  return prisma.article.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { author: { select: { name: true } } },
  });
}

export async function listPublishedSlugs() {
  const rows = await prisma.article.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true },
  });
  return rows.map((r) => r.slug);
}

export async function searchPublishedArticles(query: string) {
  return prisma.$queryRaw<
    Array<{
      id: string;
      slug: string;
      title: string;
      excerpt: string;
      category: Category;
      isPremium: boolean;
      readingTimeMin: number;
      rank: number;
    }>
  >`
    SELECT id, slug, title, excerpt, category, "isPremium", "readingTimeMin",
           ts_rank("searchVector", plainto_tsquery('english', ${query})) AS rank
    FROM "Article"
    WHERE status = 'PUBLISHED'
      AND "searchVector" @@ plainto_tsquery('english', ${query})
    ORDER BY rank DESC
    LIMIT 20
  `;
}
