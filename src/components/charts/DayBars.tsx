"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatDate, shortDate } from "@/src/lib/format";

type Props = { title: string; days: { date: string; value: number }[]; format?: (value: number) => string; className?: string };

/** One bar per day, with the value of the pointed or focused day on top. */
export function DayBars({ title, days, format = String, className }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const top = Math.max(1, ...days.map((d) => d.value));
  const shown = active === null ? null : days[active];
  return (
    <figure>
      <figcaption className="mb-3 flex min-h-6 flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="text-muted-foreground">{shown ? formatDate(shown.date) : `Highest day: ${format(top)}`}</span>
        {shown && <span className="font-semibold tabular-nums">{format(shown.value)}</span>}
      </figcaption>
      <div className={cn("flex h-44 items-end gap-0.5 border-b", className)} onMouseLeave={() => setActive(null)}>
        {days.map((d, i) => (
          <button key={d.date} type="button" aria-label={`${formatDate(d.date)}: ${format(d.value)}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} className="flex h-full min-w-0 flex-1 cursor-default! items-end justify-center outline-offset-0">
            <span className={cn("block w-full max-w-6 rounded-t-[4px] transition-colors", active === i ? "bg-deep" : "bg-primary")} style={{ height: d.value > 0 ? `max(3px, ${(d.value / top) * 100}%)` : 0 }} />
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-muted-foreground" aria-hidden>
        <span>{days[0] && shortDate(days[0].date)}</span>
        <span>{days.length > 1 && shortDate(days[days.length - 1]!.date)}</span>
      </div>
      <span className="sr-only">{title}</span>
    </figure>
  );
}
