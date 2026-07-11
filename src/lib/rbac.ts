import type { ArticleStatus, Role } from "@prisma/client";

export class ForbiddenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ForbiddenError";
  }
}

export interface Actor {
  id: string;
  role: Role;
}

const ARTICLE_TRANSITIONS: Record<string, Role[]> = {
  "DRAFT->IN_REVIEW": ["WRITER", "EDITOR", "ADMIN"],
  "DRAFT->ARCHIVED": ["WRITER", "EDITOR", "ADMIN"],
  "IN_REVIEW->DRAFT": ["EDITOR", "ADMIN"],
  "IN_REVIEW->PUBLISHED": ["EDITOR", "ADMIN"],
  "PUBLISHED->IN_REVIEW": ["EDITOR", "ADMIN"],
  "PUBLISHED->ARCHIVED": ["EDITOR", "ADMIN"],
  "ARCHIVED->DRAFT": ["ADMIN"],
};

export function canTransitionArticleStatus(
  role: Role,
  from: ArticleStatus,
  to: ArticleStatus,
): boolean {
  return ARTICLE_TRANSITIONS[`${from}->${to}`]?.includes(role) ?? false;
}

export function assertCanTransitionArticleStatus(
  role: Role,
  from: ArticleStatus,
  to: ArticleStatus,
): void {
  if (!canTransitionArticleStatus(role, from, to)) {
    throw new ForbiddenError(
      `Role ${role} cannot transition an article from ${from} to ${to}`,
    );
  }
}

export function hasRole(role: Role, allowed: Role[]): boolean {
  return allowed.includes(role);
}

export function assertHasRole(role: Role, allowed: Role[]): void {
  if (!hasRole(role, allowed)) {
    throw new ForbiddenError(
      `Requires one of roles [${allowed.join(", ")}], got ${role}`,
    );
  }
}

/**
 * Writers may only submit their own drafts for review; editors/admins may
 * act on any article. Ownership is irrelevant for every other transition.
 */
export function assertCanSubmitForReview(
  actor: Actor,
  article: { authorId: string; status: ArticleStatus },
): void {
  assertCanTransitionArticleStatus(actor.role, article.status, "IN_REVIEW");
  if (actor.role === "WRITER" && article.authorId !== actor.id) {
    throw new ForbiddenError("Writers may only submit their own articles for review");
  }
}
