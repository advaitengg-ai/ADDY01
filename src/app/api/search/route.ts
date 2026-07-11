import { NextResponse } from "next/server";

import { searchPublishedArticles } from "@/lib/articles";
import { searchQuerySchema } from "@/schemas/article";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = searchQuerySchema.safeParse({ q: searchParams.get("q") ?? "" });

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const results = await searchPublishedArticles(parsed.data.q);
  return NextResponse.json({ results });
}
