"use client";

import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { doctorService } from "@/src/apiservice/doctorService";
import { addDays, formatDay, formatTime, shortDate, today, weekday } from "@/src/lib/format";
import type { Shift } from "@/src/types/people.types";

type Props = { doctorId: string; schedule: Shift[]; date: string; time: string; onChange: (date: string, time: string) => void };

/** Two weeks of days, then the times of the chosen day. Booked times stay visible but cannot be picked. */
export function SlotPicker({ doctorId, schedule, date, time, onChange }: Props) {
  const { data, isPending } = useQuery({ queryKey: ["slots", doctorId, date], queryFn: () => doctorService.slots(doctorId, date), staleTime: 0 });
  const days = Array.from({ length: 14 }, (_, i) => addDays(today(), i));
  const works = (day: string) => schedule.some((s) => s.day === weekday(day).toLowerCase());
  const slots = data?.slots ?? [];
  const parts = [
    { name: "Morning", slots: slots.filter((s) => s.time < "12:00") },
    { name: "Afternoon", slots: slots.filter((s) => s.time >= "12:00" && s.time < "17:00") },
    { name: "Evening", slots: slots.filter((s) => s.time >= "17:00") },
  ].filter((p) => p.slots.length);

  return (
    <div className="min-w-0">
      <div role="group" aria-label="Day" className="-mx-1 flex gap-2 overflow-x-auto p-1 pb-3">
        {days.map((day) => (
          <button key={day} type="button" disabled={!works(day)} aria-pressed={day === date} onClick={() => onChange(day, "")} className={cn("w-16 shrink-0 rounded-2xl border px-1 py-2.5 text-center transition-colors duration-quick disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:opacity-60", day === date ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card enabled:hover:border-primary")}>
            <span className="block text-xs">{day === today() ? "Today" : weekday(day)}</span>
            <span className="block font-display font-semibold">{shortDate(day)}</span>
          </button>
        ))}
      </div>
      <div className="mt-1 min-h-28" aria-live="polite">
        {isPending ? (
          <Skeleton className="h-24 w-full rounded-xl" />
        ) : !slots.some((s) => s.available) ? (
          <p className="rounded-xl bg-muted p-4 text-muted-foreground">
            {data?.onLeave ? "The doctor is on leave" : "No free time"} on {formatDay(date)}. Please pick another day.
          </p>
        ) : (
          parts.map((part) => (
            <fieldset key={part.name} className="mb-3">
              <legend className="mb-1.5 text-sm font-medium text-muted-foreground">{part.name}</legend>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {part.slots.map((slot) => (
                  <button key={slot.time} type="button" disabled={!slot.available} aria-label={slot.available ? undefined : `${formatTime(slot.time)}, booked`} aria-pressed={slot.time === time} onClick={() => onChange(date, slot.time)} className={cn("h-11 rounded-xl border text-sm font-medium tabular-nums transition-[scale,background-color,color] duration-quick ease-pop", slot.time === time ? "scale-105 border-primary bg-primary text-primary-foreground" : "border-input bg-card enabled:hover:border-primary enabled:hover:bg-secondary disabled:cursor-not-allowed disabled:border-transparent disabled:bg-muted disabled:text-muted-foreground disabled:line-through")}>
                    {formatTime(slot.time)}
                  </button>
                ))}
              </div>
            </fieldset>
          ))
        )}
      </div>
    </div>
  );
}
