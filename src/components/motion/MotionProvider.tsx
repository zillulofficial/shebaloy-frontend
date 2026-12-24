"use client";

import { LazyMotion, MotionConfig } from "motion/react";

const load = () => import("./features").then((m) => m.default);

/** For the public site and the patient portal. The effects load after the page itself. Use <m.div> from "motion/react-m" inside. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={load} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}
