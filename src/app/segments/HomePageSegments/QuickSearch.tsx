"use client";

import { Search, Stethoscope } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { departmentIcon } from "@/src/lib/departmentIcons";
import type { Directory } from "@/src/types/people.types";

/** Finds a doctor or a department by name while typing. */
export function QuickSearch({ directory: { departments, doctors } }: { directory: Directory }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const words = text.trim().toLowerCase();
  const has = (...values: string[]) => values.join(" ").toLowerCase().includes(words);
  const found = words
    ? [
        ...departments.filter((d) => has(d.name)).map((d) => ({ key: d._id, href: `/departments/${d.code.toLowerCase()}`, name: d.name, detail: "Department", icon: departmentIcon(d.icon) })),
        ...doctors.filter((d) => has(d.name, d.specialization)).map((d) => ({ key: d._id, href: `/book?doctor=${d._id}`, name: d.name, detail: d.specialization, icon: Stethoscope })),
      ].slice(0, 6)
    : [];
  return (
    <div className="rounded-3xl border bg-card p-4 shadow-card sm:p-6">
      <form
        role="search"
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/doctors?${new URLSearchParams({ search: text.trim() })}`);
        }}
      >
        <label className="flex h-12 shrink-0 items-center sm:flex-1 gap-3 rounded-lg border border-input px-4 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
          <span className="sr-only">Search a doctor or a department</span>
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search a doctor or a department" className="min-w-0 flex-1 bg-transparent text-[1rem] outline-none" />
        </label>
        <Button type="submit" size="lg">
          Find a doctor
        </Button>
      </form>
      {words && (
        <ul className="mt-3 grid grid-cols-1 gap-1 sm:grid-cols-2" aria-label="Results">
          {found.map(({ key, href, name, detail, icon: Icon }) => (
            <li key={key}>
              <Link href={href} className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-secondary">
                <Icon className="size-5 shrink-0 text-primary" aria-hidden />
                <span>
                  <span className="block font-medium">{name}</span>
                  <span className="block text-sm text-muted-foreground">{detail}</span>
                </span>
              </Link>
            </li>
          ))}
          {!found.length && <li className="px-3 py-2 text-muted-foreground">Nothing found. Try another word.</li>}
        </ul>
      )}
    </div>
  );
}
