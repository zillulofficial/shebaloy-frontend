"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/src/components/shared/Avatar";
import { departmentColor, departmentIcon } from "@/src/lib/departmentIcons";
import { doctorPhoto } from "@/src/lib/photo";
import type { Directory } from "@/src/types/people.types";

type Found = { key: string; href: string; name: string; detail?: string; picture: React.ReactNode };

/** Finds a doctor or a department by name while typing. */
export function QuickSearch({ directory: { departments, doctors } }: { directory: Directory }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const words = text.trim().toLowerCase();
  const has = (...values: string[]) => values.join(" ").toLowerCase().includes(words);
  const groups: { title: string; items: Found[] }[] = words
    ? [
        { title: "Doctors", items: doctors.filter((d) => has(d.name, d.specialization)).slice(0, 4).map((d) => ({ key: d._id, href: `/book?doctor=${d._id}`, name: d.name, detail: d.specialization, picture: <Avatar name={d.name} photo={doctorPhoto(d)} className="size-11" /> })) },
        {
          title: "Departments",
          items: departments.filter((d) => has(d.name)).slice(0, 4).map((d) => {
            const Icon = departmentIcon(d.icon);
            const { field, text: ink } = departmentColor(d.icon);
            return { key: d._id, href: `/departments/${d.code.toLowerCase()}`, name: d.name, detail: d.description, picture: <span className="grid size-11 shrink-0 place-items-center rounded-2xl" style={{ background: field, color: ink }}><Icon className="size-5" aria-hidden /></span> };
          }),
        },
      ].filter((g) => g.items.length)
    : [];
  return (
    <div className="rounded-3xl bg-card p-3.5 shadow-float">
      <form
        role="search"
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/doctors?${new URLSearchParams({ search: text.trim() })}`);
        }}
      >
        <label className="flex h-14 shrink-0 items-center gap-3 rounded-2xl bg-background px-5 focus-within:ring-3 focus-within:ring-ring/50 sm:flex-1">
          <Search className="size-5 shrink-0 text-muted-foreground" aria-hidden />
          <span className="sr-only">Search a doctor or a department</span>
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Search a doctor or a department" className="min-w-0 flex-1 bg-transparent text-[1rem] outline-none" />
        </label>
        <Button type="submit" size="lg" round className="h-14 px-7">
          Find a doctor
        </Button>
      </form>
      {words && (
        <div className="grid grid-cols-1 gap-x-6 gap-y-4 px-2 pt-5 pb-2 md:grid-cols-2">
          {groups.map(({ title, items }) => (
            <section key={title} aria-label={title}>
              <h2 className="px-3 text-sm font-semibold tracking-normal text-muted-foreground">{title}</h2>
              <ul className="mt-1">
                {items.map(({ key, href, name, detail, picture }, i) => (
                  <li key={key} className="rise-in" style={{ "--wait": `${i * 60}ms` } as React.CSSProperties}>
                    <Link href={href} className="flex items-center gap-3.5 rounded-2xl px-3 py-2.5 hover:bg-secondary">
                      {picture}
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink">{name}</span>
                        <span className="block truncate text-sm text-muted-foreground">{detail}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {!groups.length && <p className="px-3 pb-2 text-muted-foreground">Nothing found. Try another word.</p>}
        </div>
      )}
    </div>
  );
}
