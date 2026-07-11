import { readFile } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";

import { articleFrontmatterSchema, type ArticleFrontmatter } from "@/schemas/article";

const CONTENT_ROOT = path.join(process.cwd(), "src/content/articles");

export interface ParsedArticle {
  frontmatter: ArticleFrontmatter;
  body: string;
  readingTimeMin: number;
}

export function contentPathFor(fileName: string): string {
  return path.join("src/content/articles", fileName);
}

export async function readArticleFile(contentPath: string): Promise<ParsedArticle> {
  const absolutePath = path.join(process.cwd(), contentPath);
  if (!absolutePath.startsWith(CONTENT_ROOT)) {
    throw new Error(`Refusing to read outside content root: ${contentPath}`);
  }

  const raw = await readFile(absolutePath, "utf-8");
  const { data, content } = matter(raw);
  const frontmatter = articleFrontmatterSchema.parse(data);
  const { minutes } = readingTime(content);

  return {
    frontmatter,
    body: content,
    readingTimeMin: Math.max(1, Math.ceil(minutes)),
  };
}
