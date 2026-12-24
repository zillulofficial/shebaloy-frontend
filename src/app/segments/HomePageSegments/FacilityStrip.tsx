"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/src/components/motion/Reveal";
import { FACILITY_DETAILS } from "@/src/content/facilities";
import { FACILITIES } from "@/src/lib/options";
import type { Facility } from "@/src/types/setting.types";

const FIELDS: Record<Facility, string> = { emergency: "#ffb39b", icu: "#bfe6df", laboratory: "#dceaf8", pharmacy: "#d9edc9", imaging: "#e2def6", ambulance: "#ffe0a8", rooms: "#fbdfe3" };

/** Swipes sideways, and never moves by itself. */
export function FacilityStrip({ facilities }: { facilities: Facility[] }) {
  const strip = useRef<HTMLUListElement>(null);
  const move = (way: 1 | -1) => strip.current?.scrollBy({ left: way * (strip.current.firstElementChild!.clientWidth + 20), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <section className="overflow-hidden bg-sky py-18 lg:py-28">
      <Reveal className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-4 sm:px-8">
        <h2 className="text-section font-extrabold text-ink">What you find here</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="icon-lg" round aria-label="Back" onClick={() => move(-1)}>
            <ArrowLeft className="size-5" />
          </Button>
          <Button variant="outline" size="icon-lg" round aria-label="Forward" onClick={() => move(1)}>
            <ArrowRight className="size-5" />
          </Button>
        </div>
      </Reveal>
      <ul ref={strip} tabIndex={0} aria-label="Facilities" className="mt-10 flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 pb-4 [scrollbar-width:none] sm:scroll-px-8 sm:px-8 xl:scroll-px-[calc((100vw-80rem)/2+2rem)] xl:px-[calc((100vw-80rem)/2+2rem)]">
        {FACILITIES.filter((f) => facilities.includes(f.value)).map(({ value, label }) => {
          const { icon: Icon, text } = FACILITY_DETAILS[value];
          return (
            <li key={value} className="flex w-[min(82vw,26rem)] shrink-0 snap-start flex-col overflow-hidden rounded-3xl bg-card shadow-card">
              <div className="relative grid h-64 place-items-center overflow-hidden" style={{ background: FIELDS[value] }}>
                <span className="absolute -right-16 -bottom-28 size-72 rounded-full bg-white/35" />
                <span className="absolute -top-20 -left-14 size-52 rounded-full bg-white/25" />
                <span className="relative grid size-36 place-items-center rounded-full bg-white text-primary shadow-raised">
                  <Icon className="size-16" strokeWidth={1.5} aria-hidden />
                </span>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-ink">{label}</h3>
                <p className="mt-1.5 text-[1rem] text-muted-foreground">{text}</p>
                {value === "laboratory" && (
                  <Link href="/lab-tests" className="mt-3 inline-block font-semibold text-primary hover:underline">
                    See the prices
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
