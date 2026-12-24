import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = { label: string; value: string | number; detail?: string; icon: LucideIcon; href?: string; attention?: boolean };

export function StatTile({ label, value, detail, icon: Icon, href, attention }: Props) {
  const body = (
    <>
      <span className="flex items-center justify-between gap-2 text-sm font-medium text-muted-foreground">
        {label}
        <Icon className={cn("size-5", attention ? "text-amber" : "text-primary")} aria-hidden />
      </span>
      <span className="mt-2 block font-display text-2xl leading-none sm:text-3xl font-bold text-deep">{value}</span>
      {detail && <span className="mt-2 block text-sm text-muted-foreground">{detail}</span>}
    </>
  );
  const look = "block rounded-2xl border bg-card p-4 sm:p-5";
  return href ? (
    <Link href={href} className={cn(look, "transition-colors hover:border-primary")}>
      {body}
    </Link>
  ) : (
    <div className={look}>{body}</div>
  );
}
