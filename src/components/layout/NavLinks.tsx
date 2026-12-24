"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { NavItem } from "@/src/lib/dashboard-navigation";

export function NavLinks({ items, root, onNavigate }: { items: NavItem[]; root: string; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <ul className="space-y-1">
      {items.map(({ href, label, icon: Icon }) => {
        const active = path === href || (href !== root && path.startsWith(`${href}/`));
        return (
          <li key={href}>
            <Link href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={cn("flex h-10 items-center gap-3 rounded-lg px-3 font-medium transition-colors", active ? "bg-primary text-primary-foreground" : "text-foreground/80 hover:bg-secondary hover:text-secondary-foreground")}>
              <Icon className="size-5 shrink-0" aria-hidden />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
