"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/src/components/shared/States";
import { money } from "@/src/lib/format";
import type { PublicLabTest } from "@/src/types/site.types";

/** One calm list. Prices never move or fade. */
export function LabPrices({ tests }: { tests: PublicLabTest[] }) {
  const [search, setSearch] = useState("");
  const words = search.trim().toLowerCase();
  const shown = tests.filter((t) => `${t.name} ${t.code} ${t.category}`.toLowerCase().includes(words));
  return (
    <div className="mx-auto max-w-3xl">
      <label className="flex h-14 items-center gap-3 rounded-2xl bg-background px-5 focus-within:ring-3 focus-within:ring-ring/50">
        <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <span className="sr-only">Search a test</span>
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search a test" className="min-w-0 flex-1 bg-transparent text-[1rem] outline-none" />
      </label>
      <p role="status" className="mt-4 text-muted-foreground">
        {shown.length} {shown.length === 1 ? "test" : "tests"}
      </p>
      {!shown.length && <EmptyState title="No test found" text="Ask the hospital if it is offered." />}
      {[...new Set(shown.map((t) => t.category))].map((category) => (
        <section key={category} className="mt-8">
          <h2 className="border-b-2 border-ink pb-2 text-xl font-bold text-ink">{category}</h2>
          <ul className="divide-y">
            {shown.filter((t) => t.category === category).map((t) => (
              <li key={t._id} className="flex justify-between gap-4 py-3.5 text-[1rem]">
                <span>{t.name}</span>
                <span className="font-semibold tabular-nums">{money(t.price)}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
