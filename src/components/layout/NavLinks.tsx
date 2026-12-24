"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/src/lib/dashboard-navigation";

/** "rail" shows only the icons on tablets. */
export function NavLinks({ items, root, rail, onNavigate }: { items: NavItem[]; root: string; rail?: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <ul className="space-y-1">
      {items.map(({ href, label, icon: Icon }) => {
        const active = path === href || (href !== root && path.startsWith(`${href}/`));
        return (
          <li key={href}>
            <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} title={rail ? label : undefined} className={cn("flex h-10 items-center gap-3 rounded-lg px-3 font-medium transition-colors", rail && "max-lg:justify-center", active ? "bg-secondary font-semibold text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
              <Icon className="size-5 shrink-0" aria-hidden />
              <span className={cn(rail && "max-lg:sr-only")}>{label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
