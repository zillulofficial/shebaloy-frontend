"use client";

import { Clock } from "lucide-react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { AppointmentActions } from "@/src/app/segments/AppointmentPageSegments/AppointmentActions";
import { EmptyState } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { formatTime, shortDate } from "@/src/lib/format";
import type { Appointment, AppointmentStatus } from "@/src/types/care.types";

export const isOver = (a: Appointment) => ["completed", "cancelled", "no_show"].includes(a.status);
const RANK: Partial<Record<AppointmentStatus, number>> = { in_consultation: 0, checked_in: 1, confirmed: 2, requested: 2 };

/** With the doctor first, then waiting by queue number, then still to come by time, then finished. */
export const queueOrder = (list: Appointment[]) =>
  [...list].sort((a, b) => {
    const step = (RANK[a.status] ?? 3) - (RANK[b.status] ?? 3);
    if (step) return step;
    return a.status === "checked_in" ? (a.token ?? 0) - (b.token ?? 0) : a.time.localeCompare(b.time);
  });

type Props = { appointments: Appointment[]; showDoctor?: boolean; showDate?: boolean; empty: string };

/** Appointments in the order given, each with its next step. A row slides when its place changes. */
export function Queue({ appointments, showDoctor, showDate, empty }: Props) {
  if (!appointments.length) return <EmptyState title={empty} />;
  return (
    <ol className="divide-y">
      {appointments.map((a) => (
        <m.li key={a._id} layout="position" className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3 first:pt-0 last:pb-0">
          {!showDate && (
            <p className={cn("grid size-11 shrink-0 place-content-center rounded-xl text-center font-display text-lg font-bold tabular-nums", a.token ? "bg-secondary text-primary" : "bg-muted text-muted-foreground")}>
              <span className="sr-only">{a.token ? "Queue number" : "Not here yet"}</span>
              {a.token ?? <Clock className="size-5" aria-hidden />}
            </p>
          )}
          <div className="w-18 shrink-0">
            <p className="font-semibold text-foreground tabular-nums">{formatTime(a.time)}</p>
            {showDate && <p className="text-sm text-muted-foreground">{shortDate(a.date)}</p>}
          </div>
          <div className="min-w-32 flex-1">
            <p className="font-semibold">{a.patientId.name}</p>
            <p className="text-sm text-muted-foreground">{showDoctor ? a.doctorId.name : a.reason || a.patientId.patientNo}</p>
          </div>
          <StatusBadge status={a.status} />
          <div className="flex gap-2 empty:hidden">
            <AppointmentActions appointment={a} />
          </div>
        </m.li>
      ))}
    </ol>
  );
}
