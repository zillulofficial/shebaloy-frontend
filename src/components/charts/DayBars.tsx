"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { formatDate, shortDate, today } from "@/src/lib/format";

type Props = { title: string; days: { date: string; value: number }[]; format?: (value: number) => string; className?: string; /** Bars rise from the ground. For the first look of the day only. */ grow?: boolean };

/** One bar per day, with the value of the pointed or focused day on top. Today's bar is coral. */
export function DayBars({ title, days, format = String, className, grow }: Props) {
  const [active, setActive] = useState<number | null>(null);
  const top = Math.max(1, ...days.map((d) => d.value));
  const shown = active === null ? null : days[active];
  const last = days.at(-1);
  const now = today();
  return (
    <figure>
      <figcaption className="mb-3 flex min-h-6 flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="text-muted-foreground">{shown ? formatDate(shown.date) : `Highest day: ${format(top)}`}</span>
        {shown && <span className="font-semibold tabular-nums">{format(shown.value)}</span>}
      </figcaption>
      <div className={cn("flex h-44 items-end gap-1 border-b", className)} onMouseLeave={() => setActive(null)}>
        {days.map((d, i) => (
          <button key={d.date} type="button" aria-label={`${formatDate(d.date)}: ${format(d.value)}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)} className="flex h-full min-w-0 flex-1 cursor-default! items-end justify-center outline-offset-0">
            <span className={cn("block w-full max-w-8 rounded-t-md transition-opacity duration-quick", d.date === now ? "bg-coral" : "bg-linear-to-b from-teal to-primary", active !== null && active !== i && "opacity-45", grow && "bar-grow")} style={{ height: d.value > 0 ? `max(3px, ${(d.value / top) * 100}%)` : 0, "--wait": `${i * 12}ms` } as React.CSSProperties} />
          </button>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-muted-foreground" aria-hidden>
        <span>{days[0] && shortDate(days[0].date)}</span>
        <span className="flex items-center gap-1.5">{last?.date === now && <span className="size-2 rounded-full bg-coral" />}{days.length > 1 && last && (last.date === now ? "Today" : shortDate(last.date))}</span>
      </div>
      <span className="sr-only">{title}</span>
    </figure>
  );
}
