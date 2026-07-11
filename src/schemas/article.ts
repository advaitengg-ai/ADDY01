import { z } from "zod";

export const CATEGORY_VALUES = [
  "INVESTING",
  "BUDGETING",
  "TAXES",
  "RETIREMENT",
  "MARKET_ANALYSIS",
] as const;

export const CATEGORY_LABELS: Record<(typeof CATEGORY_VALUES)[number], string> = {
  INVESTING: "Investing",
  BUDGETING: "Budgeting",
  TAXES: "Taxes",
  RETIREMENT: "Retirement",
  MARKET_ANALYSIS: "Market Analysis",
};

export function categoryToSlug(category: (typeof CATEGORY_VALUES)[number]): string {
  return category.toLowerCase().replace(/_/g, "-");
}

export function slugToCategory(
  slug: string,
): (typeof CATEGORY_VALUES)[number] | undefined {
  return CATEGORY_VALUES.find((c) => categoryToSlug(c) === slug);
}

export const articleFrontmatterSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z
    .string()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug must be lowercase kebab-case"),
  excerpt: z.string().min(1).max(500),
  category: z.enum(CATEGORY_VALUES),
  tags: z.array(z.string().min(1).max(40)).max(10).default([]),
  authorEmail: z.string().email(),
  isPremium: z.boolean().default(false),
});

export type ArticleFrontmatter = z.infer<typeof articleFrontmatterSchema>;

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1).max(100),
});
