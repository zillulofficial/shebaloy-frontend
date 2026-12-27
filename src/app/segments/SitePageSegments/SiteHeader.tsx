"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { homeOf, useAuth } from "@/src/app/provider/AuthProvider";
import { Logo } from "@/src/components/shared/Logo";
import { SITE_NAV } from "@/src/lib/site-navigation";

const onScroll = (listen: () => void) => {
  window.addEventListener("scroll", listen, { passive: true });
  return () => window.removeEventListener("scroll", listen);
};

/** Floats over the top of the page: clear at first, frosted glass once the page has scrolled. */
export function SiteHeader() {
  const { user } = useAuth();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const scrolled = useSyncExternalStore(onScroll, () => window.scrollY > 24, () => false);
  // Only the front page starts with a dark picture
  const onDark = path === "/" && !scrolled;
  const account = { href: user ? homeOf(user) : "/login", text: user ? "My account" : "Sign in" };
  const isHere = (href: string) => path === href || path.startsWith(`${href}/`);
  return (
    <header className="fixed inset-x-0 top-3 z-30 px-3 sm:px-6">
      <div className={cn("mx-auto flex h-15 max-w-7xl items-center gap-2 rounded-full pr-2 pl-4 transition-[background-color,box-shadow,color] duration-move sm:pl-5", scrolled && "bg-white/80 shadow-raised backdrop-blur-lg backdrop-saturate-150", onDark ? "text-white" : "text-ink")}>
        <Link href="/" className="mr-auto flex min-w-0 rounded-full">
          <Logo light={onDark} />
        </Link>
        <nav aria-label="Main" className="hidden items-center lg:flex">
          {SITE_NAV.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={isHere(href) ? "page" : undefined} className="group rounded-full px-3 py-2 font-medium">
              <span className={cn("bg-linear-to-r from-current to-current bg-size-[0%_2px] bg-bottom-left bg-no-repeat pb-1 transition-[background-size] duration-move ease-enter group-hover:bg-size-[100%_2px]", isHere(href) && "bg-size-[100%_2px]")}>{label}</span>
            </Link>
          ))}
        </nav>
        <Link href={account.href} className={buttonVariants({ variant: "ghost", round: true, className: cn("hidden h-11 sm:inline-flex", onDark && "hover:bg-white/15 hover:text-white") })}>
          {account.text}
        </Link>
        <Link href="/book" className={buttonVariants({ variant: "coral", round: true, className: "h-11 px-5 font-semibold" })}>
          Book
        </Link>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger render={<Button variant="ghost" size="icon" round aria-label="Open the menu" className={cn("size-11 lg:hidden", onDark && "hover:bg-white/15 hover:text-white")} />}>
            <Menu className="size-5" />
          </SheetTrigger>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>Menu</SheetTitle>
            </SheetHeader>
            <nav aria-label="All pages" className="grid px-2">
              {[...SITE_NAV, { href: account.href, label: account.text }].map(({ href, label }) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={isHere(href) ? "page" : undefined} className={cn("rounded-2xl px-4 py-3 font-display text-2xl font-bold tracking-tight text-ink", isHere(href) ? "bg-secondary text-primary" : "hover:bg-muted")}>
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
