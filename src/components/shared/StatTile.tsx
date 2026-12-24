import { TrendingDown, TrendingUp, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Sparkline } from "@/src/components/charts/Sparkline";

type Props = {
  label: string;
  value: string | number;
  detail?: string;
  icon: LucideIcon;
  href?: string;
  attention?: boolean;
  /** One number per day, today last. Draws the line and the change since yesterday. */
  trend?: number[];
  format?: (value: number) => string;
};

export function StatTile({ label, value, detail, icon: Icon, href, attention, trend, format = String }: Props) {
  const change = trend && trend.length > 1 ? trend.at(-1)! - trend.at(-2)! : null;
  const Arrow = change !== null && change < 0 ? TrendingDown : TrendingUp;
  const body = (
    <>
      <span className="flex items-start justify-between gap-2 text-sm font-medium text-muted-foreground">
        {label}
        <span className={cn("-mt-1 grid size-9 shrink-0 place-items-center rounded-lg", attention ? "bg-amber-soft text-amber" : "bg-secondary text-primary")}>
          <Icon className="size-5" aria-hidden />
        </span>
      </span>
      <span className="mt-1 flex items-end justify-between gap-3">
        <span className="text-2xl leading-none font-semibold tabular-nums sm:text-kpi">{value}</span>
        {trend && <Sparkline values={trend} />}
      </span>
      {(detail || change !== null) && (
        <span className="mt-2.5 block text-sm text-muted-foreground">
          {change !== null && (
            <span className="flex items-center gap-1">
              {change !== 0 && <Arrow className="size-3.5 text-primary" aria-hidden />}
              {change === 0 ? "Same as yesterday" : `${format(Math.abs(change))} ${change > 0 ? "more" : "less"} than yesterday`}
            </span>
          )}
          {detail && <span className="block">{detail}</span>}
        </span>
      )}
    </>
  );
  const look = "block min-w-0 rounded-2xl border bg-card p-4 shadow-card sm:p-6";
  return href ? (
    <Link href={href} className={cn(look, "transition-colors hover:border-primary")}>
      {body}
    </Link>
  ) : (
    <div className={look}>{body}</div>
  );
}
