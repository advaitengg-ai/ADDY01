import { describe, expect, it } from "vitest";

import { contentPathFor, readArticleFile } from "@/lib/mdx";

describe("readArticleFile", () => {
  it("parses frontmatter and computes reading time for a seeded article", async () => {
    const parsed = await readArticleFile(contentPathFor("index-funds-explained.mdx"));

    expect(parsed.frontmatter.title).toBe("Index Funds, Explained");
    expect(parsed.frontmatter.slug).toBe("index-funds-explained");
    expect(parsed.frontmatter.category).toBe("INVESTING");
    expect(parsed.frontmatter.isPremium).toBe(false);
    expect(parsed.readingTimeMin).toBeGreaterThan(0);
    expect(parsed.body).toContain("index fund");
  });

  it("rejects a contentPath outside the content root", async () => {
    await expect(readArticleFile("../../etc/passwd")).rejects.toThrow();
  });
});
