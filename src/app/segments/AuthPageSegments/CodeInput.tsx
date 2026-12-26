"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

const LENGTH = 6;

/** Looks like six boxes, but is one field, so pasting, screen readers and the phone's own code suggestion all work. */
export function CodeInput({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        6-number code
      </label>
      <div className="group relative">
        <input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, LENGTH))}
          inputMode="numeric"
          autoComplete="one-time-code"
          autoFocus
          required
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-note` : undefined}
          className="absolute inset-0 z-10 size-full cursor-text opacity-0"
        />
        <div aria-hidden className="grid grid-cols-6 gap-2 sm:gap-3">
          {Array.from({ length: LENGTH }, (_, i) => (
            <span
              key={i}
              className={cn(
                "grid h-14 place-items-center rounded-xl border bg-card font-display text-2xl font-bold text-ink tabular-nums transition-[border-color,box-shadow] duration-quick sm:h-16",
                error ? "border-destructive" : value[i] ? "border-primary" : "border-input",
                i === Math.min(value.length, LENGTH - 1) && "group-focus-within:border-ring group-focus-within:ring-3 group-focus-within:ring-ring/50",
              )}
            >
              {value[i]}
            </span>
          ))}
        </div>
      </div>
      {error && (
        <p id={`${id}-note`} role="alert" className="staff-in mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
