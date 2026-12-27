"use client";

import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";
import { isOpen } from "@/src/lib/schedule";
import type { Shift } from "@/src/types/people.types";

const everyMinute = (listen: () => void) => {
  const timer = setInterval(listen, 30_000);
  return () => clearInterval(timer);
};

/** From the working hours in Settings. It says nothing when the hospital has not filled them in. */
export function OpenNow({ hours }: { hours: Shift[] }) {
  const open = useSyncExternalStore(everyMinute, () => isOpen(hours), () => null);
  if (!hours.length || open === null) return null;
  return <span className={cn("rounded-full px-3 py-1 text-sm font-semibold", open ? "bg-good-soft text-good" : "bg-muted text-muted-foreground")}>{open ? "Open now" : "Closed now"}</span>;
}
