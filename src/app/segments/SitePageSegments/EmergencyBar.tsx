import { Phone } from "lucide-react";
import { telLink } from "@/src/lib/contact";

/** Always at the bottom of a phone screen. */
export function EmergencyBar({ phone }: { phone?: string }) {
  if (!phone) return null;
  return (
    <a href={telLink(phone)} className="sticky bottom-0 z-30 flex h-13 items-center justify-center gap-2 bg-destructive text-[1rem] font-semibold text-white sm:hidden">
      <Phone className="size-5" aria-hidden /> Emergency: {phone}
    </a>
  );
}
