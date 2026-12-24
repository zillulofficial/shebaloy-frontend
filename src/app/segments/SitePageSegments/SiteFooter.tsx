import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Reveal } from "@/src/components/motion/Reveal";
import { Logo } from "@/src/components/shared/Logo";
import { mapLink, openingHours, telLink } from "@/src/lib/contact";
import { today, weekday } from "@/src/lib/format";
import { LEGAL_NAV, SITE_NAV } from "@/src/lib/site-navigation";
import type { Hospital } from "@/src/types/setting.types";

const link = "text-white/80 underline-offset-4 hover:text-white hover:underline";

/** The closing band of every page. Contact details the hospital has not filled in are left out. */
export function SiteFooter({ hospital }: { hospital: Hospital }) {
  const { name, address, phone, email, emergencyPhone, visitingHours } = hospital;
  const hours = openingHours(hospital).find(([day]) => day.startsWith(weekday(today())))?.[1];
  // The name in Bangla belongs to the product. A hospital with its own name shows that.
  const word = name === "Shebaloy" ? "সেবালয়" : name;
  return (
    <footer className="relative isolate overflow-hidden bg-ink bg-[radial-gradient(60%_90%_at_85%_0,rgb(20_163_168/0.55),transparent),radial-gradient(40%_70%_at_10%_100%,rgb(255_138_101/0.28),transparent)] text-white [--ring:#5cc8b8]">
      <div className="mx-auto max-w-7xl px-4 pt-18 sm:px-8 lg:pt-28">
        <Reveal>
          <h2 className="max-w-[14ch] text-section font-extrabold">Your time is ready when you are</h2>
          <div className="mt-7">
            <Link href="/book" className={buttonVariants({ variant: "coral", size: "lg", round: true, className: "font-semibold" })}>
              <CalendarPlus /> Book an appointment
            </Link>
          </div>
        </Reveal>
        <div className="mt-16 grid grid-cols-1 gap-10 border-t border-white/15 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Logo light />
            {address && (
              <p className="text-white/80">
                {address}
                <br />
                <a href={mapLink(address)} target="_blank" rel="noreferrer" className={cn(link, "font-semibold")}>
                  Open in Google Maps
                </a>
              </p>
            )}
          </div>
          <div>
            <h3 className="mb-3 font-semibold">Visit or call</h3>
            <ul className="space-y-2 text-white/80">
              {phone && <li><a href={telLink(phone)} className={link}>{phone}</a></li>}
              {email && <li><a href={`mailto:${email}`} className={link}>{email}</a></li>}
              {hours && <li>{hours === "Closed" ? "Closed today" : `Today ${hours}`}</li>}
              {visitingHours && <li>Visiting hours: {visitingHours}</li>}
            </ul>
          </div>
          {[{ title: "Hospital", items: SITE_NAV }, { title: "Good to know", items: LEGAL_NAV }].map(({ title, items }) => (
            <nav key={title} aria-label={title}>
              <h3 className="mb-3 font-semibold">{title}</h3>
              <ul className="space-y-2">
                {items.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className={link}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-10 text-sm text-white/80">
          In an emergency, {emergencyPhone ? <>call <a href={telLink(emergencyPhone)} className="font-semibold text-coral">{emergencyPhone}</a> or 999</> : "call 999"}. Please don&apos;t book online.
        </p>
      </div>
      <p aria-hidden lang={name === "Shebaloy" ? "bn" : undefined} className={cn("mt-4 text-center font-display font-bold whitespace-nowrap text-white/9 select-none", word.length > 10 ? "text-[clamp(2.5rem,8vw,7rem)] leading-[1.3]" : "text-[clamp(6rem,24vw,20rem)] leading-[1.3]")}>
        {word}
      </p>
    </footer>
  );
}
