"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { today } from "@/src/lib/format";

const DURATION = 600;

/** True on the first look of the day in this browser. Only for screens that are drawn after their data has loaded. */
export function useFirstToday(name: string) {
  const key = `first-look:${name}`;
  const [first] = useState(() => {
    try {
      return localStorage.getItem(key) !== today();
    } catch {
      return false;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, today());
    } catch {
      // Without storage the page simply shows its numbers at once
    }
  }, [key]);
  return first;
}

/** Counts up once, when first seen. The real number is always in the HTML. Never use it for medical values or prices. */
export function CountUp({ value, format = String }: { value: number; format?: (value: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const write = useEffectEvent((share: number) => {
    if (ref.current) ref.current.textContent = format(Math.round(value * share));
  });

  useEffect(() => {
    const node = ref.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      seen.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - start) / DURATION));
        write(1 - (1 - t) ** 3);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    });
    seen.observe(node);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      write(1);
    };
  }, []);

  return (
    <span ref={ref} className="tabular-nums">
      {format(value)}
    </span>
  );
}
