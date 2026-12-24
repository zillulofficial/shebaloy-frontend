"use client";

import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { CareLine } from "@/src/components/motion/CareLine";
import { DrawnTick } from "@/src/components/motion/DrawnTick";

const TIMES = ["4:00", "4:20", "4:40", "5:00", "5:20", "5:40", "6:00", "6:20", "6:40"];
const TAKEN = ["4:00", "4:40", "6:00"];
const CHOSEN = "5:20";

const PickTime = () => (
  <>
    <p className="mb-4 font-display text-xl font-bold text-ink">Pick a time</p>
    <div className="grid grid-cols-3 gap-2 text-sm">
      {TIMES.map((t) => (
        <span key={t} className={cn("grid h-11 place-items-center rounded-xl", t === CHOSEN ? "pop-in bg-primary font-semibold text-white [--wait:500ms]" : TAKEN.includes(t) ? "text-muted-foreground line-through" : "bg-white ring-1 ring-border")}>
          {t}
        </span>
      ))}
    </div>
    <span className="mt-5 grid h-12 place-items-center rounded-full bg-coral font-semibold text-ink">Book this time</span>
  </>
);
const Confirmed = () => (
  <div className="grid justify-items-center gap-5 py-6 text-center">
    <DrawnTick />
    <p className="font-display text-xl font-bold text-ink">Visit confirmed</p>
    <p className="text-muted-foreground">Today at {CHOSEN} pm</p>
  </div>
);
const Queue = () => (
  <div className="py-6 text-center">
    <p className="font-display text-9xl leading-none font-extrabold text-primary">7</p>
    <p className="mt-4 font-display text-xl font-bold text-ink">Your queue number</p>
    <p className="text-muted-foreground">Listen for it, or watch the desk</p>
  </div>
);

const STEPS = [
  { title: "Choose a doctor and a time", text: "You only see times that are really free. A time someone else has booked is crossed out.", Screen: PickTime },
  { title: "The desk confirms it", text: "You see the answer in your account, together with every other visit.", Screen: Confirmed },
  { title: "Come and check in", text: "Give your name at reception and get your queue number.", Screen: Queue },
];

/** On a wide screen the phone stays still and its picture follows the step being read. On a small one every step has its own picture. */
export function BookingStory() {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const steps = [...list.current!.children];
    const middle = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setActive(steps.indexOf(e.target))), { rootMargin: "-42% 0px -48%" });
    steps.forEach((s) => middle.observe(s));
    return () => middle.disconnect();
  }, []);
  const { Screen } = STEPS[active];
  return (
    <div className="grid items-start gap-16 lg:grid-cols-[1fr_340px] lg:gap-28">
      <ol ref={list} className="space-y-14 lg:space-y-0">
        {STEPS.map(({ title, text, Screen: Picture }, i) => (
          <li key={title} className="lg:flex lg:min-h-96 lg:flex-col lg:justify-center">
            <div>
              <h3 className={cn("text-2xl font-bold text-ink transition-colors duration-move sm:text-3xl", i !== active && "lg:text-muted-foreground")}>
                {i + 1}. {title}
              </h3>
              <p className="mt-2.5 max-w-[40ch] text-lg text-muted-foreground">{text}</p>
              {i < STEPS.length - 1 && <CareLine shape="pulse" onScroll className="mt-8 hidden h-12 w-60 lg:block" />}
            </div>
            <div aria-hidden className="mt-6 max-w-sm rounded-3xl bg-linear-to-b from-secondary to-white p-6 shadow-raised lg:hidden">
              <Picture />
            </div>
          </li>
        ))}
      </ol>
      <div aria-hidden className="sticky top-28 hidden h-130 rounded-[48px] bg-ink p-3 shadow-float lg:block">
        <div className="relative h-full overflow-hidden rounded-[37px] bg-linear-to-b from-secondary to-white to-45%">
          <AnimatePresence initial={false}>
            <m.div key={active} className="absolute inset-0 px-6 py-14" initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -28 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
              <Screen />
            </m.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
