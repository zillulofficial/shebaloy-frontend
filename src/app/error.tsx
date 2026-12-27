"use client";

import { Button } from "@/components/ui/button";
import { SleepingHouse } from "@/src/app/segments/SitePageSegments/SleepingHouse";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <SleepingHouse title="Something went wrong on this page" text="Nothing you saved is lost.">
      <Button variant="coral" size="lg" round className="font-semibold" onClick={reset}>
        Try again
      </Button>
    </SleepingHouse>
  );
}
