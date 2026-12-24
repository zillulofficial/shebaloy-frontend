import type { Shift } from "@/src/types/people.types";
import { addDays, formatTime, today, weekday } from "./format";
import { WEEK } from "./options";

/** The next day, from today, on which this doctor works. */
export function firstWorkingDay(schedule: Shift[]) {
  for (let i = 0; i < 7; i++) {
    const day = addDays(today(), i);
    if (schedule.some((s) => s.day === weekday(day).toLowerCase())) return day;
  }
  return today();
}

/** "Sat, Mon, Wed" */
export const workingDays = (schedule: Shift[]) =>
  WEEK.filter((d) => schedule.some((s) => s.day === d.value))
    .map((d) => d.label.slice(0, 3))
    .join(", ") || "No days set yet";

export const shiftText = (shift: Shift) => `${formatTime(shift.start)} to ${formatTime(shift.end)}`;
