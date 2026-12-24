"use client";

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
import { useRouter } from "next/navigation";
import { NavLinks } from "./NavLinks";

type Props = { root: string; groups: { title?: string; items: NavItem[] }[]; children: React.ReactNode };

/** The frame around the staff dashboard and the patient portal: sidebar, top bar, content. */
export function AppShell({ root, groups, children }: Props) {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  if (!user) return null;

  const nav = (close?: () => void) => (
    <nav aria-label="Main" className="space-y-6">
      {groups.map((group, i) => (
        <div key={group.title ?? i}>
          {group.title && <p className="mb-2 px-3 text-sm text-muted-foreground">{group.title}</p>}
          <NavLinks items={group.items} root={root} onNavigate={close} />
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-dvh lg:pl-64">
      <a href="#content" className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <aside className="no-print fixed inset-y-0 left-0 hidden w-64 flex-col overflow-y-auto border-r bg-card px-4 py-5 lg:flex">
        <Link href={root} className="mb-8 px-2">
          <Logo />
        </Link>
        {nav()}
      </aside>
      <header className="no-print sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/95 px-4 sm:px-8">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" className="lg:hidden" />}>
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
        <p className="hidden text-muted-foreground sm:block">{formatDay(today())}</p>
        <DropdownMenu>
          <DropdownMenuTrigger render={<button type="button" className="ml-auto flex items-center gap-3 rounded-full py-1 pr-3 pl-1 text-left hover:bg-secondary" />}>
            <Avatar name={user.name} className="size-9 bg-primary text-primary-foreground" />
            <span className="leading-tight">
              <span className="block max-w-40 truncate font-semibold">{user.name}</span>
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
        {children}
      </main>
    </div>
  );
}
