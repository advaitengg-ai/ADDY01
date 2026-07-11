import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { assertCanSubmitForReview, assertCanTransitionArticleStatus } from "@/lib/rbac";

/**
 * These are plain server-side functions, not Next.js "use server" Server
 * Actions — a Server Action bound to a public form would let a client pass
 * any actorId it likes, defeating the role check entirely. `actorId` must
 * come from a trusted source on the server (a verified session), never
 * from client input. There's no session yet (Auth.js lands with the Users
 * & Roles feature); callers currently have to supply actorId themselves,
 * which is why this isn't exposed to the client at all yet.
 */

const idSchema = z.string().min(1);

async function loadActor(actorId: string) {
  const actor = await prisma.user.findUniqueOrThrow({ where: { id: idSchema.parse(actorId) } });
  return { id: actor.id, role: actor.role };
}

export async function submitForReview(articleId: string, actorId: string) {
  const id = idSchema.parse(articleId);
  const actor = await loadActor(actorId);
  const article = await prisma.article.findUniqueOrThrow({ where: { id } });

  assertCanSubmitForReview(actor, article);

  return prisma.article.update({
    where: { id },
    data: { status: "IN_REVIEW" },
  });
}

export async function publishArticle(articleId: string, actorId: string) {
  const id = idSchema.parse(articleId);
  const actor = await loadActor(actorId);
  const article = await prisma.article.findUniqueOrThrow({ where: { id } });

  assertCanTransitionArticleStatus(actor.role, article.status, "PUBLISHED");

  return prisma.article.update({
    where: { id },
    data: { status: "PUBLISHED", publishedAt: new Date(), editorId: actor.id },
  });
}

export async function sendBackToDraft(articleId: string, actorId: string) {
  const id = idSchema.parse(articleId);
  const actor = await loadActor(actorId);
  const article = await prisma.article.findUniqueOrThrow({ where: { id } });

  assertCanTransitionArticleStatus(actor.role, article.status, "DRAFT");

  return prisma.article.update({
    where: { id },
    data: { status: "DRAFT" },
  });
}

export async function archiveArticle(articleId: string, actorId: string) {
  const id = idSchema.parse(articleId);
  const actor = await loadActor(actorId);
  const article = await prisma.article.findUniqueOrThrow({ where: { id } });

  assertCanTransitionArticleStatus(actor.role, article.status, "ARCHIVED");

  return prisma.article.update({
    where: { id },
    data: { status: "ARCHIVED" },
  });
}
