import { describe, expect, it } from "vitest";

import {
  ForbiddenError,
  assertCanSubmitForReview,
  assertCanTransitionArticleStatus,
  canTransitionArticleStatus,
} from "@/lib/rbac";

describe("canTransitionArticleStatus", () => {
  it("allows a writer to submit a draft for review", () => {
    expect(canTransitionArticleStatus("WRITER", "DRAFT", "IN_REVIEW")).toBe(true);
  });

  it("does not allow a writer to publish", () => {
    expect(canTransitionArticleStatus("WRITER", "IN_REVIEW", "PUBLISHED")).toBe(false);
  });

  it("allows an editor to publish an in-review article", () => {
    expect(canTransitionArticleStatus("EDITOR", "IN_REVIEW", "PUBLISHED")).toBe(true);
  });

  it("allows an admin to restore an archived article to draft", () => {
    expect(canTransitionArticleStatus("ADMIN", "ARCHIVED", "DRAFT")).toBe(true);
  });

  it("does not allow an editor to restore an archived article to draft", () => {
    expect(canTransitionArticleStatus("EDITOR", "ARCHIVED", "DRAFT")).toBe(false);
  });

  it("rejects an undefined transition", () => {
    expect(canTransitionArticleStatus("ADMIN", "DRAFT", "PUBLISHED")).toBe(false);
  });
});

describe("assertCanTransitionArticleStatus", () => {
  it("throws ForbiddenError for a disallowed transition", () => {
    expect(() =>
      assertCanTransitionArticleStatus("READER", "DRAFT", "IN_REVIEW"),
    ).toThrow(ForbiddenError);
  });

  it("does not throw for an allowed transition", () => {
    expect(() =>
      assertCanTransitionArticleStatus("EDITOR", "IN_REVIEW", "PUBLISHED"),
    ).not.toThrow();
  });
});

describe("assertCanSubmitForReview", () => {
  const writer = { id: "writer-1", role: "WRITER" as const };
  const otherWriter = { id: "writer-2", role: "WRITER" as const };
  const editor = { id: "editor-1", role: "EDITOR" as const };

  it("lets a writer submit their own draft", () => {
    expect(() =>
      assertCanSubmitForReview(writer, { authorId: "writer-1", status: "DRAFT" }),
    ).not.toThrow();
  });

  it("blocks a writer from submitting someone else's draft", () => {
    expect(() =>
      assertCanSubmitForReview(otherWriter, { authorId: "writer-1", status: "DRAFT" }),
    ).toThrow(ForbiddenError);
  });

  it("lets an editor submit any draft for review", () => {
    expect(() =>
      assertCanSubmitForReview(editor, { authorId: "writer-1", status: "DRAFT" }),
    ).not.toThrow();
  });

  it("blocks submitting an article that isn't in DRAFT", () => {
    expect(() =>
      assertCanSubmitForReview(writer, { authorId: "writer-1", status: "PUBLISHED" }),
    ).toThrow(ForbiddenError);
  });
});
