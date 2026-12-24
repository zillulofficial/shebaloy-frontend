"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { homeOf, useAuth } from "@/src/app/provider/AuthProvider";
import { Logo } from "@/src/components/shared/Logo";
import { SITE_NAV } from "@/src/lib/site-navigation";

export function SiteHeader() {
  const { user } = useAuth();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const account = { href: user ? homeOf(user) : "/login", text: user ? "My account" : "Sign in" };
  const isHere = (href: string) => path === href || path.startsWith(`${href}/`);
  return (
    <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-8">
        <Link href="/" className="mr-auto flex min-w-0 rounded-lg">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {SITE_NAV.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={isHere(href) ? "page" : undefined} className={cn("rounded-lg px-3 py-2 font-medium transition-colors", isHere(href) ? "bg-secondary text-primary" : "text-foreground/80 hover:bg-muted")}>
              {label}
            </Link>
          ))}
        </nav>
        <Link href={account.href} className={buttonVariants({ variant: "ghost", className: "hidden sm:inline-flex" })}>
          {account.text}
        </Link>
        <Link href="/book" className={buttonVariants()}>
          Book
        </Link>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open the menu" className="lg:hidden" />}>
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
            </SheetHeader>
            <nav aria-label="All pages" className="grid px-2">
              {[...SITE_NAV, { href: account.href, label: account.text }].map(({ href, label }) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={isHere(href) ? "page" : undefined} className={cn("rounded-lg px-3 py-3 text-[1rem] font-medium", isHere(href) ? "bg-secondary text-primary" : "hover:bg-muted")}>
                  {label}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
