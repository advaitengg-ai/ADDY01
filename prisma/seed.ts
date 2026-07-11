import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

import { contentPathFor, readArticleFile } from "../src/lib/mdx";

const prisma = new PrismaClient();

const DEV_PASSWORD = "password123";

const USERS: { email: string; name: string; role: Role }[] = [
  { email: "admin@ledger.test", name: "Ada Admin", role: Role.ADMIN },
  { email: "editor@ledger.test", name: "Eli Editor", role: Role.EDITOR },
  { email: "writer@ledger.test", name: "Wren Writer", role: Role.WRITER },
  { email: "reader@ledger.test", name: "Remy Reader", role: Role.READER },
];

// File name -> whether it's published on seed (everything else lands as DRAFT,
// so the editorial workflow has something to demonstrate immediately).
const ARTICLE_FILES: { fileName: string; publish: boolean }[] = [
  { fileName: "index-funds-explained.mdx", publish: true },
  { fileName: "50-30-20-budget.mdx", publish: true },
  { fileName: "401k-vs-roth-ira.mdx", publish: true },
  { fileName: "tax-loss-harvesting.mdx", publish: true },
  { fileName: "reading-market-cycles.mdx", publish: false },
];

async function main() {
  const passwordHash = await bcrypt.hash(DEV_PASSWORD, 10);

  const usersByEmail = new Map<string, { id: string }>();
  for (const u of USERS) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, role: u.role },
      create: { email: u.email, name: u.name, role: u.role, passwordHash },
    });
    usersByEmail.set(u.email, user);
  }

  const editor = usersByEmail.get("editor@ledger.test")!;

  let publishedAt = new Date("2026-06-01T09:00:00.000Z");

  for (const { fileName, publish } of ARTICLE_FILES) {
    const contentPath = contentPathFor(fileName);
    const { frontmatter, readingTimeMin } = await readArticleFile(contentPath);

    const author = usersByEmail.get(frontmatter.authorEmail);
    if (!author) {
      throw new Error(`No seeded user for authorEmail ${frontmatter.authorEmail}`);
    }

    await prisma.article.upsert({
      where: { slug: frontmatter.slug },
      update: {},
      create: {
        slug: frontmatter.slug,
        title: frontmatter.title,
        excerpt: frontmatter.excerpt,
        contentPath,
        category: frontmatter.category,
        tags: frontmatter.tags,
        isPremium: frontmatter.isPremium,
        readingTimeMin,
        authorId: author.id,
        editorId: publish ? editor.id : null,
        status: publish ? "PUBLISHED" : "DRAFT",
        publishedAt: publish ? publishedAt : null,
      },
    });

    publishedAt = new Date(publishedAt.getTime() + 1000 * 60 * 60 * 24 * 5);
  }

  console.log(`Seeded ${USERS.length} users and ${ARTICLE_FILES.length} articles.`);
  console.log(`Dev login password for all seeded users: ${DEV_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
