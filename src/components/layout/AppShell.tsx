"use client";

import * as m from "motion/react-m";
import { LogOut, Menu, UserRound } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { Avatar } from "@/src/components/shared/Avatar";
import { Logo } from "@/src/components/shared/Logo";
import { formatDay, today } from "@/src/lib/format";
import { roleName } from "@/src/lib/options";
import type { NavItem } from "@/src/lib/dashboard-navigation";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { CommandBar } from "./CommandBar";
import { NavLinks } from "./NavLinks";

type Props = { root: string; groups: { title?: string; items: NavItem[] }[]; children: React.ReactNode };

/** The frame around the staff dashboard and the patient portal: sidebar, top bar, content. */
export function AppShell({ root, groups, children }: Props) {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  if (!user) return null;
  const staff = user.role !== "patient";

  const nav = (close?: () => void, rail = false) => (
    <nav aria-label="Main" className="space-y-6">
      {groups.map((group, i) => (
        <div key={group.title ?? i}>
          {group.title && <p className={cn("mb-2 px-3 text-sm text-muted-foreground", rail && "max-lg:sr-only")}>{group.title}</p>}
          <NavLinks items={group.items} root={root} rail={rail} onNavigate={close} />
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-dvh bg-[linear-gradient(var(--secondary),transparent_24rem)] md:pl-24 lg:pl-68">
      <a href="#content" className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <m.aside layoutRoot layoutScroll className="no-print fixed inset-y-3 left-3 z-20 hidden w-18 flex-col overflow-y-auto rounded-3xl bg-card px-3 py-5 shadow-raised md:flex lg:w-62 lg:px-4">
        <Link href={root} className="mb-8 px-1.5">
          <Logo rail />
        </Link>
        {nav(undefined, true)}
      </m.aside>
      <header className="no-print sticky top-0 z-30 flex h-16 items-center gap-3 bg-secondary/85 px-4 backdrop-blur-md sm:px-8">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" className="md:hidden" />}>
            <Menu />
          </SheetTrigger>
          <SheetContent side="left" className="overflow-y-auto">
            <SheetHeader>
              <SheetTitle>
                <Logo />
              </SheetTitle>
            </SheetHeader>
            <div className="px-4 pb-6">{nav(() => setOpen(false))}</div>
          </SheetContent>
        </Sheet>
        {staff && <CommandBar pages={groups.flatMap((g) => g.items)} />}
        <p className="hidden text-muted-foreground xl:block">{formatDay(today())}</p>
        <DropdownMenu>
          <DropdownMenuTrigger render={<button type="button" className="ml-auto flex items-center gap-3 rounded-full py-1 pr-3 pl-1 text-left transition-colors hover:bg-card" />}>
            <Avatar name={user.name} className="size-9 bg-primary text-primary-foreground" />
            <span className="leading-tight">
              <span className="block max-w-28 truncate font-semibold sm:max-w-40">{user.name}</span>
              <span className="block text-sm text-muted-foreground">{roleName(user.role)}</span>
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => router.push(`${root}/profile`)}>
              <UserRound /> Profile and password
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => void signOut()}>
              <LogOut /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>
      <main id="content" className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8">
        <div key={path} className="page-in">
          {children}
        </div>
      </main>
    </div>
  );
}
