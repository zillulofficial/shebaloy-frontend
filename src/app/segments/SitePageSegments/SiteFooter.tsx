import Link from "next/link";
import { Logo } from "@/src/components/shared/Logo";
import { telLink } from "@/src/lib/contact";
import { LEGAL_NAV, SITE_NAV } from "@/src/lib/site-navigation";
import type { Hospital } from "@/src/types/setting.types";

const link = "text-muted-foreground hover:text-foreground hover:underline";

export function SiteFooter({ hospital }: { hospital: Hospital }) {
  const { address, phone, email, emergencyPhone } = hospital;
  return (
    <footer className="border-t">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-3 sm:px-8">
        <div className="space-y-3">
          <Logo />
          {address && <p className="text-muted-foreground">{address}</p>}
          {phone && <p><a href={telLink(phone)} className={link}>{phone}</a></p>}
          {email && <p><a href={`mailto:${email}`} className={link}>{email}</a></p>}
        </div>
        {[{ title: "Hospital", items: SITE_NAV }, { title: "Good to know", items: LEGAL_NAV }].map(({ title, items }) => (
          <nav key={title} aria-label={title}>
            <h2 className="mb-3 font-semibold">{title}</h2>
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
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <p className="border-t py-6 text-sm text-muted-foreground">
          In an emergency, {emergencyPhone ? <>call <a href={telLink(emergencyPhone)} className="font-semibold text-destructive">{emergencyPhone}</a> or 999</> : "call 999"}. Please don&apos;t book online.
        </p>
      </div>
    </footer>
  );
}
