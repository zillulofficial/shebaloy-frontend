import { Mail, MapPin, Phone, Siren } from "lucide-react";
import { cn } from "@/lib/utils";
import { mapLink, openingHours, telLink } from "@/src/lib/contact";
import type { Hospital } from "@/src/types/setting.types";
import { OpenNow } from "./OpenNow";

const tile = "group flex min-w-0 flex-col justify-between gap-8 rounded-3xl p-6 transition-[translate,box-shadow] duration-move ease-enter hover:-translate-y-1 hover:shadow-raised";

/** Tap to call, write or find the way. Whatever the hospital has not filled in is left out. */
export function ContactFacts({ hospital }: { hospital: Hospital }) {
  const { address, phone, emergencyPhone, email, visitingHours, workingHours } = hospital;
  const hours = openingHours(hospital);
  const tiles = [
    { name: "Emergency", value: emergencyPhone, href: emergencyPhone && telLink(emergencyPhone), icon: Siren, look: "bg-destructive text-white" },
    { name: "Call us", value: phone, href: phone && telLink(phone), icon: Phone, look: "bg-secondary text-ink" },
    { name: "Email", value: email, href: email && `mailto:${email}`, icon: Mail, look: "bg-sky text-ink" },
  ].filter((t) => t.value);
  return (
    <div className="space-y-4">
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {tiles.map(({ name, value, href, icon: Icon, look }) => (
          <li key={name} className="grid min-w-0 sm:last:odd:col-span-full">
            <a href={href} className={cn(tile, look)}>
              <Icon className="size-9" strokeWidth={1.6} aria-hidden />
              <span className="min-w-0">
                <span className="block">{name}</span>
                <span className="block font-display text-xl font-bold [overflow-wrap:anywhere] tabular-nums">{value}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      {address && (
        <a href={mapLink(address)} target="_blank" rel="noreferrer" className={cn(tile, "relative isolate min-h-64 justify-end overflow-hidden bg-[#e4efe9] text-ink")}>
          <svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 size-full" fill="none" aria-hidden>
            <path d="M0 210c140-30 260 40 400 10s260-60 400-20v100H0Z" fill="#cfe5f3" />
            <g stroke="#fff" strokeWidth="16">
              <path d="M-10 90h820M160-10v320M420-10c0 120-60 180-20 320M640-10v320M-10 190l420-40 400 30" />
            </g>
            <path d="M200 110h80v44h-80zM470 20h70v50h-70zM680 110h80v40h-80z" fill="#c5dfd3" />
          </svg>
          <MapPin className="absolute top-[34%] left-1/2 size-14 -translate-x-1/2 -translate-y-1/2 fill-coral text-ink transition-transform duration-enter ease-pop group-hover:-translate-y-[60%]" strokeWidth={1.4} aria-hidden />
          <span className="w-fit rounded-2xl bg-white px-5 py-3 shadow-card">
            <span className="block font-semibold">{address}</span>
            <span className="block font-semibold text-primary">Open in Google Maps</span>
          </span>
        </a>
      )}
      {(hours.length > 0 || visitingHours) && (
        <div className="rounded-3xl bg-background p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-ink">Opening hours</h2>
            <OpenNow hours={workingHours} />
          </div>
          <dl className="mt-3 divide-y">
            {[...hours, ...(visitingHours ? [["Visiting patients", visitingHours]] : [])].map(([day, text]) => (
              <div key={day} className="flex justify-between gap-4 py-2.5">
                <dt>{day}</dt>
                <dd className="text-right font-medium tabular-nums">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}
