import { TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Sparkline } from "@/src/components/charts/Sparkline";
import { CountUp } from "@/src/components/motion/CountUp";

type Props = {
  label: string;
  /** A number is written with "format". */
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  href?: string;
  attention?: boolean;
  /** The one tile that leads the row, on the deep gradient. */
  lead?: boolean;
  /** Counts up. Only for the first look of the day at totals, never beside a patient. */
  count?: boolean;
  /** One number per day, today last. Draws the line and the change since yesterday. */
  trend?: number[];
  format?: (value: number) => string;
  className?: string;
};

export function StatTile({ label, value, detail, icon: Icon, href, attention, lead, count, trend, format = String, className }: Props) {
  const change = trend && trend.length > 1 ? trend.at(-1)! - trend.at(-2)! : null;
  const Arrow = change !== null && change < 0 ? TrendingDown : TrendingUp;
  const quiet = lead ? "text-white/90" : "text-muted-foreground";
  const body = (
    <>
      <span className={cn("flex items-start justify-between gap-2 text-sm font-medium", quiet)}>
        {label}
        <span className={cn("-mt-1 grid size-9 shrink-0 place-items-center rounded-xl", lead ? "bg-white/15 text-white" : attention ? "bg-amber-soft text-amber" : "bg-secondary text-primary")}>
          <Icon className="size-5 fill-current/15" aria-hidden />
        </span>
      </span>
      <span className="mt-1 flex items-end justify-between gap-3">
        <span className={cn("font-display leading-none font-bold tabular-nums", lead ? "text-3xl sm:text-4xl" : "text-2xl sm:text-kpi")}>{typeof value === "string" ? value : count ? <CountUp value={value} format={format} /> : format(value)}</span>
        {trend && <Sparkline values={trend} light={lead} grow={count} />}
      </span>
      {(detail || change !== null) && (
        <span className={cn("mt-2.5 block text-sm", quiet)}>
          {change !== null && (
            <span className="flex items-center gap-1">
              {change !== 0 && <Arrow className={cn("size-3.5", !lead && "text-primary")} aria-hidden />}
              {change === 0 ? "Same as yesterday" : `${format(Math.abs(change))} ${change > 0 ? "more" : "less"} than yesterday`}
            </span>
          )}
          {detail && <span className="block">{detail}</span>}
        </span>
      )}
    </>
  );
  const look = cn("block min-w-0 rounded-2xl p-4 shadow-card sm:p-6", lead ? "bg-linear-135 from-ink to-primary text-white" : "bg-card", className);
  return href ? (
    <Link href={href} className={cn(look, "transition-[translate,box-shadow] duration-quick ease-enter hover:-translate-y-0.5 hover:shadow-raised")}>
      {body}
    </Link>
  ) : (
    <div className={look}>{body}</div>
  );
}
