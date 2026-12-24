import { cn } from "@/lib/utils";

/** A circle, then a tick, drawn once. Show it only after the server has confirmed. */
export function DrawnTick({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" className={cn("size-28 stroke-success", className)} aria-hidden>
      <circle cx="60" cy="60" r="52" pathLength={1} className="draw [animation-duration:520ms]" />
      <path d="m38 62 16 16 30-34" pathLength={1} className="draw [animation-delay:520ms] [animation-duration:380ms]" />
    </svg>
  );
}
