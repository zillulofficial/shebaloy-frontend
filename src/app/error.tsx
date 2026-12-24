"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-3xl font-bold text-foreground">Something went wrong on this page</h1>
      <p className="text-muted-foreground">Nothing you saved is lost.</p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
