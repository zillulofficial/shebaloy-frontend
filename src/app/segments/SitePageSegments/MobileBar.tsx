import { CalendarPlus, Phone } from "lucide-react";
import Link from "next/link";
import { telLink } from "@/src/lib/contact";

/** Always within reach of the thumb on a phone. */
export function MobileBar({ emergencyPhone }: { emergencyPhone?: string }) {
  const button = "flex h-12 flex-1 items-center justify-center gap-2 rounded-full px-3 text-[0.9375rem] font-semibold";
  return (
    <nav aria-label="Quick actions" className="site-bar sticky bottom-0 z-30 flex gap-2 bg-white/90 px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-12px_rgb(6_46_53/0.25)] backdrop-blur-lg sm:hidden">
      <Link href="/book" className={`${button} bg-coral text-ink`}>
        <CalendarPlus className="size-5" aria-hidden /> Book
      </Link>
      {emergencyPhone && (
        <a href={telLink(emergencyPhone)} aria-label={`Call emergency, ${emergencyPhone}`} className={`${button} flex-[1.6] bg-destructive text-white tabular-nums`}>
          <Phone className="size-5 shrink-0" aria-hidden /> {emergencyPhone}
        </a>
      )}
    </nav>
  );
}
