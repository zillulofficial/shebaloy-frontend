import { ArrowRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = { icon: LucideIcon; label: string; value: React.ReactNode; next: string; href: string; color: string };

/** One part of the record with one next step. The tile itself stays still, because it can hold an amount. */
export function PortalTile({ icon: Icon, label, value, next, href, color }: Props) {
  return (
    <Link href={href} className={cn("group flex min-h-52 flex-col rounded-3xl p-6 text-ink transition-shadow duration-move hover:shadow-raised", color)}>
      <Icon className="size-10" strokeWidth={1.5} aria-hidden />
      <span className="mt-auto pt-6">{label}</span>
      <span className="font-display text-4xl font-extrabold tracking-tight tabular-nums">{value}</span>
      <span className="mt-3 flex items-center gap-2 font-semibold">
        {next} <ArrowRight className="size-4 transition-transform duration-quick group-hover:translate-x-1" aria-hidden />
      </span>
    </Link>
  );
}
