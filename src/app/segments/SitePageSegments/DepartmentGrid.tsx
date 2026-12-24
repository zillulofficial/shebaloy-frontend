import Link from "next/link";
import { departmentIcon } from "@/src/lib/departmentIcons";
import type { Directory } from "@/src/types/people.types";

export function DepartmentGrid({ departments }: { departments: Directory["departments"] }) {
  if (!departments.length) return <p className="text-muted-foreground">The hospital has not listed its departments yet.</p>;
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {departments.map((d) => {
        const Icon = departmentIcon(d.icon);
        return (
          <li key={d._id}>
            <Link href={`/departments/${d.code.toLowerCase()}`} className="flex h-full flex-col rounded-3xl border bg-card p-6 shadow-card transition-colors hover:border-primary">
              <span className="mb-4 grid size-12 place-items-center rounded-2xl bg-secondary text-primary">
                <Icon className="size-6" aria-hidden />
              </span>
              <span className="text-lg font-semibold">{d.name}</span>
              <span className="mt-1 text-muted-foreground">{d.description}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
