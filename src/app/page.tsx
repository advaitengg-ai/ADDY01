import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const CATEGORIES = [
  "Investing",
  "Budgeting",
  "Taxes",
  "Retirement",
  "Market Analysis",
] as const;

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-8 px-6 py-24 text-center">
      <div className="flex flex-col gap-3">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Ledger
        </h1>
        <p className="text-muted-foreground text-balance text-lg">
          Personal finance content, explained clearly. Scaffold is live —
          articles, accounts, and subscriptions ship next.
        </p>
      </div>

      <Card className="w-full text-left">
        <CardHeader>
          <CardTitle>Coming next</CardTitle>
          <CardDescription>
            Built one feature at a time, starting with content.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="text-muted-foreground grid grid-cols-2 gap-2 text-sm sm:grid-cols-5">
            {CATEGORIES.map((category) => (
              <li
                key={category}
                className="border-border rounded-md border px-3 py-2 text-center"
              >
                {category}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </main>
  );
}
