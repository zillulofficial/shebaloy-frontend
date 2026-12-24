"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { doctorService } from "@/src/apiservice/doctorService";
import { Select } from "@/src/components/forms/Field";
import { Panel } from "@/src/components/shared/Panel";
import { useAction } from "@/src/hooks/useAction";
import { formatDate, today } from "@/src/lib/format";
import { WEEK } from "@/src/lib/options";
import type { Doctor, Shift } from "@/src/types/people.types";

export function ScheduleEditor({ doctor }: { doctor: Doctor }) {
  const [shifts, setShifts] = useState<Shift[]>(doctor.weeklySchedule);
  const [leave, setLeave] = useState(doctor.leaveDates.filter((d) => d >= today()));
  const [slotMinutes, setSlotMinutes] = useState(doctor.slotMinutes);
  const [newLeave, setNewLeave] = useState("");
  const save = useAction((input: Parameters<typeof doctorService.saveSchedule>[1]) => doctorService.saveSchedule(doctor._id, input));
  const change = (index: number, part: Partial<Shift>) => setShifts((list) => list.map((s, i) => (i === index ? { ...s, ...part } : s)));

  return (
    <Panel
      title={doctor.name}
      description={doctor.specialization}
      action={
        <Button disabled={save.isPending} onClick={() => save.mutate({ slotMinutes, weeklySchedule: shifts, leaveDates: leave })}>
          {save.isPending ? "Saving…" : "Save schedule"}
        </Button>
      }
    >
      <label className="mb-6 flex w-fit items-center gap-3 font-medium">
        Minutes for each patient
        <Select className="w-24" value={String(slotMinutes)} onChange={(e) => setSlotMinutes(Number(e.target.value))} options={[...new Set([5, 10, 15, 20, 30, 45, 60, slotMinutes])].sort((a, b) => a - b).map((m) => ({ value: String(m), label: String(m) }))} />
      </label>
      <ul className="divide-y border-y">
        {WEEK.map((day) => {
          const own = shifts.map((shift, index) => ({ shift, index })).filter((s) => s.shift.day === day.value);
          return (
            <li key={day.value} className="flex flex-wrap items-start gap-x-4 gap-y-2 py-3">
              <span className="w-full font-semibold sm:w-28 sm:pt-2">{day.label}</span>
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                {!own.length && <span className="py-2 text-muted-foreground">Day off</span>}
                {own.map(({ shift, index }) => (
                  <span key={index} className="flex max-w-full items-center gap-1 rounded-lg bg-secondary p-1 sm:gap-1.5">
                    <Input type="time" aria-label={`${day.label} from`} value={shift.start} onChange={(e) => change(index, { start: e.target.value })} className="min-w-0 px-2 sm:w-34" />
                    to
                    <Input type="time" aria-label={`${day.label} until`} value={shift.end} onChange={(e) => change(index, { end: e.target.value })} className="min-w-0 px-2 sm:w-34" />
                    <Button variant="ghost" size="icon-sm" aria-label={`Remove this ${day.label} shift`} onClick={() => setShifts((list) => list.filter((_, i) => i !== index))}>
                      <X />
                    </Button>
                  </span>
                ))}
                <Button variant="ghost" size="sm" onClick={() => setShifts((list) => [...list, { day: day.value, ...(own.length ? { start: "16:00", end: "20:00" } : { start: "09:00", end: "13:00" }) }])}>
                  <Plus /> Add hours
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
      <h3 className="mt-6 text-lg font-semibold text-foreground">Leave days</h3>
      <form
        className="mt-2 flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (newLeave) setLeave((list) => [...new Set([...list, newLeave])].sort());
          setNewLeave("");
        }}
      >
        <Input type="date" aria-label="Leave day" min={today()} value={newLeave} onChange={(e) => setNewLeave(e.target.value)} className="w-44" />
        <Button type="submit" variant="outline" disabled={!newLeave}>
          Add leave day
        </Button>
        {leave.map((d) => (
          <span key={d} className="flex items-center gap-1 rounded-full bg-amber-soft py-1 pr-1 pl-3 text-sm font-semibold text-amber">
            {formatDate(d)}
            <button type="button" aria-label={`Remove ${formatDate(d)}`} onClick={() => setLeave((list) => list.filter((x) => x !== d))} className="grid size-7 place-items-center rounded-full hover:bg-card">
              <X className="size-4" />
            </button>
          </span>
        ))}
      </form>
    </Panel>
  );
}
