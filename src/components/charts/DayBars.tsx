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
  const spoken = shown ?? last;
  const point = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    setActive(Math.min(days.length - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * days.length))));
  };
  return (
    <figure>
      <figcaption className="mb-3 flex min-h-6 flex-wrap items-baseline justify-between gap-2 text-sm">
        <span className="text-muted-foreground">{shown ? formatDate(shown.date) : `Highest day: ${format(top)}`}</span>
        {shown && <span className="font-semibold tabular-nums">{format(shown.value)}</span>}
      </figcaption>
      <div
        role="slider"
        tabIndex={0}
        aria-label={`${title}. Use the arrow keys to read each day.`}
        aria-valuemin={1}
        aria-valuemax={days.length}
        aria-valuenow={(active ?? days.length - 1) + 1}
        aria-valuetext={spoken && `${formatDate(spoken.date)}: ${format(spoken.value)}`}
        onPointerMove={(e) => point(e)}
        onPointerDown={(e) => point(e)}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={(e) => {
          const from = active ?? days.length;
          const to = { ArrowLeft: from - 1, ArrowRight: from + 1, Home: 0, End: days.length - 1 }[e.key];
          if (to === undefined) return;
          e.preventDefault();
          setActive(Math.min(days.length - 1, Math.max(0, to)));
        }}
        className={cn("flex h-44 touch-pan-y items-end gap-1 border-b", className)}
      >
        {days.map((d, i) => (
          <span key={d.date} className="flex h-full min-w-0 flex-1 items-end justify-center">
            <span className={cn("block w-full max-w-8 rounded-t-md transition-opacity duration-quick", d.date === now ? "bg-coral" : "bg-linear-to-b from-teal to-primary", active !== null && active !== i && "opacity-45", grow && "bar-grow")} style={{ height: d.value > 0 ? `max(3px, ${(d.value / top) * 100}%)` : 0, "--wait": `${i * 22}ms` } as React.CSSProperties} />
          </span>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-muted-foreground" aria-hidden>
        <span>{days[0] && shortDate(days[0].date)}</span>
        <span className="flex items-center gap-1.5">{last?.date === now && <span className="size-2 rounded-full bg-coral" />}{days.length > 1 && last && (last.date === now ? "Today" : shortDate(last.date))}</span>
      </div>
    </figure>
  );
}
