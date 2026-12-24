"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/src/components/shared/States";
import { money } from "@/src/lib/format";
import type { PublicLabTest } from "@/src/types/site.types";

export function LabPrices({ tests }: { tests: PublicLabTest[] }) {
  const [search, setSearch] = useState("");
  const words = search.trim().toLowerCase();
  const shown = tests.filter((t) => `${t.name} ${t.code} ${t.category}`.toLowerCase().includes(words));
  return (
    <>
      <label className="mb-8 grid max-w-md gap-1.5 text-sm font-medium">
        Search a test
        <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
      </label>
      {!shown.length && <EmptyState title="No test found" text="Ask the hospital if it is offered." />}
      <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
        {[...new Set(shown.map((t) => t.category))].map((category) => (
          <section key={category} className="rounded-3xl border p-6 shadow-card">
            <h2 className="mb-2 text-lg font-semibold">{category}</h2>
            <ul className="divide-y">
              {shown.filter((t) => t.category === category).map((t) => (
                <li key={t._id} className="flex justify-between gap-4 py-2.5">
                  <span>{t.name}</span>
                  <span className="font-semibold tabular-nums">{money(t.price)}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
