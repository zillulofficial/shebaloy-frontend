import { Phone } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { FACILITY_DETAILS } from "@/src/content/facilities";
import { telLink } from "@/src/lib/contact";
import { FACILITIES } from "@/src/lib/options";
import type { Facility } from "@/src/types/setting.types";

const FIELDS = ["bg-peach", "bg-sky", "bg-secondary"];

function Picture({ facility, className }: { facility: Facility; className?: string }) {
  const { icon: Icon } = FACILITY_DETAILS[facility];
  return (
    <div className={cn("relative grid h-72 place-items-center overflow-hidden rounded-3xl lg:h-88", className)}>
      <span className="absolute -right-20 -bottom-32 size-96 rounded-full bg-white/50" />
      <span className="absolute -top-24 -left-16 size-64 rounded-full bg-white/40" />
      <span className="relative grid size-40 place-items-center rounded-full bg-white text-primary shadow-raised">
        <Icon className="size-18" strokeWidth={1.4} aria-hidden />
      </span>
    </div>
  );
}

/** Emergency in its own band, then a large picture and text that change sides. */
export function FacilityGrid({ facilities, emergencyPhone }: { facilities: Facility[]; emergencyPhone?: string }) {
  const shown = FACILITIES.filter((f) => facilities.includes(f.value));
  const urgent = shown.find((f) => f.value === "emergency");
  return (
    <>
      {urgent && (
        <section className="bg-coral text-ink">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-8 px-4 py-14 sm:px-8 lg:py-20">
            <div className="max-w-2xl">
              <h2 className="text-section font-extrabold">{urgent.label}</h2>
              <p className="mt-3 text-lg">{FACILITY_DETAILS.emergency.text}</p>
            </div>
            {emergencyPhone && (
              <a href={telLink(emergencyPhone)} className={buttonVariants({ size: "lg", round: true, className: "h-16 bg-ink px-8 text-xl font-bold hover:bg-ink/90" })}>
                <Phone className="size-6" /> {emergencyPhone}
              </a>
            )}
          </div>
        </section>
      )}
      <ul className="mx-auto max-w-7xl space-y-16 px-4 py-18 sm:px-8 lg:space-y-24 lg:py-28">
        {shown
          .filter((f) => f !== urgent)
          .map(({ value, label }, i) => (
            <li key={value} className="reveal grid items-center gap-8 md:grid-cols-2 lg:gap-20">
              <Picture facility={value} className={cn(FIELDS[i % FIELDS.length], i % 2 === 1 && "md:order-last")} />
              <div>
                <h2 className="text-3xl font-extrabold text-ink lg:text-4xl">{label}</h2>
                <p className="mt-3 max-w-[44ch] text-lg text-muted-foreground">{FACILITY_DETAILS[value].text}</p>
                {value === "laboratory" && (
                  <Link href="/lab-tests" className={buttonVariants({ variant: "outline", size: "lg", round: true, className: "mt-6" })}>
                    See the prices
                  </Link>
                )}
              </div>
            </li>
          ))}
      </ul>
    </>
  );
}
