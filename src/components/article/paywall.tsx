import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Subscription status isn't wired up yet (lands with the Monetization
 * feature), so every premium article renders as excerpt + CTA for now —
 * nobody currently gets the full-content branch.
 */
export function Paywall({ excerpt }: { excerpt: string }) {
  return (
    <Card className="mt-6 border-amber-500/30 bg-amber-500/5">
      <CardHeader>
        <CardTitle>This is a Premium article</CardTitle>
        <CardDescription>{excerpt}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild>
          <Link href="/#premium">Upgrade to Premium</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
