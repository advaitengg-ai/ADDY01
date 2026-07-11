import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CATEGORY_LABELS } from "@/schemas/article";

export interface ArticleCardData {
  slug: string;
  title: string;
  excerpt: string;
  category: keyof typeof CATEGORY_LABELS;
  isPremium: boolean;
  readingTimeMin: number;
  author?: { name: string | null } | null;
}

export function ArticleCard({ article }: { article: ArticleCardData }) {
  return (
    <Link href={`/articles/${article.slug}`} className="block">
      <Card className="h-full transition-colors hover:border-foreground/30">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{CATEGORY_LABELS[article.category]}</Badge>
            {article.isPremium && <Badge variant="premium">Premium</Badge>}
          </div>
          <CardTitle className="text-lg">{article.title}</CardTitle>
          <CardDescription>{article.excerpt}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-xs">
            {article.author?.name ? `${article.author.name} · ` : ""}
            {article.readingTimeMin} min read
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
