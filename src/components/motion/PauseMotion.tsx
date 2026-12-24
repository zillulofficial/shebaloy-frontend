"use client";

import { Pause, Play } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Stops everything with the class "ambient" inside the nearest element that has data-scene. */
export function PauseMotion({ className }: { className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [paused, setPaused] = useState(false);
  const Icon = paused ? Play : Pause;
  return (
    <button
      ref={ref}
      type="button"
      onClick={() => {
        ref.current?.closest("[data-scene]")?.toggleAttribute("data-paused", !paused);
        setPaused(!paused);
      }}
      className={cn("inline-flex h-11 items-center gap-2 rounded-full bg-ink/70 px-4 text-sm font-medium text-white motion-reduce:hidden", className)}
    >
      <Icon className="size-4" aria-hidden />
      {paused ? "Play motion" : "Pause motion"}
    </button>
  );
}
