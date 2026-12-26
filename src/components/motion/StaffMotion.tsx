"use client";

import { LazyMotion, MotionConfig } from "motion/react";
import { useState } from "react";

const load = async () => {
  const { domMax } = await import("motion/react");
  return domMax;
};

/** For the staff panels and the portal frame: rows and the active menu item slide, always in 200 ms. */
export function StaffMotion({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}>
      <LazyMotion features={load} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}

/** Marks an element whose value has just changed. Put the result in data-changed, and globals.css lights it up once. */
export function useChanged(value: string) {
  const [seen, setSeen] = useState({ value, times: 0 });
  if (seen.value !== value) setSeen({ value, times: seen.times + 1 });
  // Two names for the same effect, so a second change starts it again
  return seen.times ? (seen.times % 2 ? "odd" : "even") : undefined;
}
