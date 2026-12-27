import Link from "next/link";
import { ViewTransition } from "react";
import { cn } from "@/lib/utils";
import { Spotlight } from "@/src/components/motion/Spotlight";
import { departmentColor, departmentIcon } from "@/src/lib/departmentIcons";
import type { Directory } from "@/src/types/people.types";

type Size = "big" | "full" | "wide" | "small";
const SPAN: Record<Size, string> = { big: "col-span-2 row-span-2", full: "col-span-2 lg:col-span-4", wide: "col-span-2", small: "" };

/** Tile sizes that always fill whole rows, for any number of departments. */
function tileSizes(count: number): Size[] {
  const sizes: Size[] = count >= 4 ? ["big", "wide", "small", "small"] : [];
  let flip = false;
  while (sizes.length < count) {
    const left = count - sizes.length;
    if (left === 1) sizes.push("full");
    else if (left === 2) sizes.push("wide", "wide");
    else if (left === 4 || left >= 7) sizes.push("small", "small", "small", "small");
    else {
      sizes.push(...(flip ? (["small", "small", "wide"] as const) : (["wide", "small", "small"] as const)));
      flip = !flip;
    }
  }
  return sizes;
}

export function DepartmentGrid({ departments }: { departments: Directory["departments"] }) {
  if (!departments.length) return <p className="text-muted-foreground">The hospital has not listed its departments yet.</p>;
  const sizes = tileSizes(departments.length);
  // General care comes first: it is where most people should start
  const isGeneral = (d: (typeof departments)[number]) => Number(d.icon === "stethoscope");
  return (
    <Spotlight>
      <ul className="reveal grid auto-rows-[13rem] grid-cols-2 gap-4 lg:grid-cols-4">
        {[...departments]
          .sort((a, b) => isGeneral(b) - isGeneral(a))
          .map((d, i) => {
            const Icon = departmentIcon(d.icon);
            const { field, text } = departmentColor(d.icon);
            const big = sizes[i] === "big";
            return (
              <li key={d._id} className={SPAN[sizes[i]]}>
                <ViewTransition name={`department-${d._id}`} share="morph" default="none">
                <Link href={`/departments/${d.code.toLowerCase()}`} style={{ background: field, color: text }} className={cn("spotlight group flex h-full flex-col justify-end overflow-hidden rounded-3xl p-5 transition-[translate,box-shadow] duration-move ease-enter hover:-translate-y-1 hover:shadow-raised focus-visible:-translate-y-1 sm:p-6", big && "[--light:rgb(92_200_184/0.35)]")}>
                  <Icon aria-hidden strokeWidth={big ? 1 : 1.5} className={cn("absolute transition-transform duration-enter ease-pop group-hover:scale-110 group-hover:-rotate-4 group-focus-visible:scale-110", big ? "top-[8%] right-[6%] size-[46%] max-h-[60%] text-mint" : "top-5 right-5 size-12 sm:size-16")} />
                  <span className={cn("font-display font-bold tracking-tight", big ? "text-3xl" : "text-xl max-sm:text-lg")}>{d.name}</span>
                  <span className={cn("mt-1 line-clamp-4 opacity-85", big ? "max-w-[34ch] text-lg" : "text-[0.9375rem] leading-snug")}>{d.description}</span>
                </Link>
                </ViewTransition>
              </li>
            );
          })}
      </ul>
    </Spotlight>
  );
}
