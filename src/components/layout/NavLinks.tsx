"use client";

import * as m from "motion/react-m";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/src/lib/dashboard-navigation";

/** "rail" shows only the icons on tablets. The filled shape slides to the page that opens. */
export function NavLinks({ items, root, rail, onNavigate }: { items: NavItem[]; root: string; rail?: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <ul className="space-y-1">
      {items.map(({ href, label, icon: Icon }) => {
        const active = path === href || (href !== root && path.startsWith(`${href}/`));
        return (
          <li key={href}>
            <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} title={rail ? label : undefined} className={cn("relative isolate flex h-10 items-center gap-3 rounded-xl px-3 font-medium transition-colors duration-quick", rail && "max-lg:justify-center", active ? "font-semibold text-white" : "text-muted-foreground hover:bg-secondary hover:text-deep")}>
              {active && <m.span layoutId={rail ? "rail-active" : "menu-active"} className="absolute inset-0 -z-10 bg-primary shadow-card" style={{ borderRadius: 10 }} />}
              <Icon className={cn("size-5 shrink-0", active ? "fill-white/25" : "fill-primary/15 text-primary")} aria-hidden />
              <span className={cn(rail && "max-lg:sr-only")}>{label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
