import type { Shift } from "@/src/types/people.types";
import { addDays, formatTime, today, weekday } from "./format";
import { WEEK } from "./options";

const clock = () => new Date(Date.now() + 6 * 3600_000).toISOString().slice(11, 16);

/** The next day this doctor sees patients. Today no longer counts once the last shift is over. */
export function nextWorkingDay(schedule: Shift[]) {
  const now = clock();
  for (let i = 0; i <= 7; i++) {
    const date = addDays(today(), i);
    if (schedule.some((s) => s.day === weekday(date).toLowerCase() && (i > 0 || s.end > now))) return date;
  }
  return null;
}
export const firstWorkingDay = (schedule: Shift[]) => nextWorkingDay(schedule) ?? today();

/** Whether these hours include this moment, in Bangladesh. */
export function isOpen(hours: Shift[]) {
  const now = clock();
  const day = weekday(today()).toLowerCase();
  return hours.some((h) => h.day === day && h.start <= now && now < h.end);
}

/** "Sat, Mon, Wed" */
export const workingDays = (schedule: Shift[]) =>
  WEEK.filter((d) => schedule.some((s) => s.day === d.value))
    .map((d) => d.label.slice(0, 3))
    .join(", ") || "No days set yet";

export const shiftText = (shift: Shift) => `${formatTime(shift.start)} to ${formatTime(shift.end)}`;
