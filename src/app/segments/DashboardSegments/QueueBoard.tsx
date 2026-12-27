"use client";

import { Clock } from "lucide-react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";
import { AppointmentActions } from "@/src/app/segments/AppointmentPageSegments/AppointmentActions";
import { useChanged } from "@/src/components/motion/StaffMotion";
import { Panel } from "@/src/components/shared/Panel";
import { EmptyState } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { formatTime } from "@/src/lib/format";
import type { Appointment } from "@/src/types/care.types";
import { isOver, queueOrder } from "./Queue";

function Ticket({ appointment: a }: { appointment: Appointment }) {
  const changed = useChanged(a.status);
  const inside = a.status === "in_consultation";
  return (
    <m.li layout="position" data-changed={a.status === "checked_in" ? changed : undefined} className={cn("flex gap-3 rounded-xl p-3", inside ? "bg-secondary" : "bg-background")}>
      <p className={cn("grid size-12 shrink-0 place-content-center rounded-xl text-center", inside ? "bg-primary text-white" : a.token ? "bg-card text-primary shadow-card" : "text-muted-foreground")}>
        <span className="sr-only">{a.token ? "Queue number" : "Not here yet"}</span>
        <span className="font-display text-2xl leading-none font-bold tabular-nums">{a.token ?? <Clock className="size-5" aria-hidden />}</span>
      </p>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap justify-between gap-x-3">
          <span className="font-semibold break-words">{a.patientId.name}</span>
          <span className="text-muted-foreground tabular-nums">{formatTime(a.time)}</span>
        </p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={a.status} />
          <div className="ml-auto flex gap-1 empty:hidden">
            <AppointmentActions appointment={a} />
          </div>
        </div>
      </div>
    </m.li>
  );
}

/** Today's patients in one lane for each doctor: with the doctor, waiting by number, then still to come. */
export function QueueBoard({ appointments }: { appointments: Appointment[] }) {
  if (!appointments.length) {
    return (
      <Panel>
        <EmptyState title="No appointments today" />
      </Panel>
    );
  }
  const busy = (id: string) => appointments.some((a) => a.doctorId._id === id && !isOver(a));
  // By name, so every doctor keeps the same place. Those who are done for today go to the end.
  const doctors = [...new Map(appointments.map((a) => [a.doctorId._id, a])).values()].sort((a, b) => Number(busy(b.doctorId._id)) - Number(busy(a.doctorId._id)) || a.doctorId.name.localeCompare(b.doctorId.name));
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(21rem,100%),1fr))] items-start gap-4">
      {doctors.map(({ doctorId: doctor, departmentId: department }) => {
        const lane = appointments.filter((a) => a.doctorId._id === doctor._id);
        const open = queueOrder(lane.filter((a) => !isOver(a)));
        const over = lane.filter(isOver);
        return (
          <li key={doctor._id} className="min-w-0 rounded-2xl bg-card p-4 shadow-card">
            <div className="mb-3 flex items-start justify-between gap-3 px-1">
              <div className="min-w-0">
                <h3 className="text-base font-semibold tracking-normal text-foreground">{doctor.name}</h3>
                <p className="text-sm text-muted-foreground">{department.name}</p>
              </div>
              <p className="shrink-0 text-sm font-semibold text-primary">{lane.filter((a) => a.status === "checked_in").length} waiting</p>
            </div>
            {open.length ? (
              <ol className="space-y-2">
                {open.map((a) => (
                  <Ticket key={a._id} appointment={a} />
                ))}
              </ol>
            ) : (
              <p className="px-1 py-4 text-muted-foreground">Nobody left for today.</p>
            )}
            {over.length > 0 && (
              <details className="mt-3 px-1">
                <summary className="cursor-pointer rounded-md py-1 text-sm font-medium text-muted-foreground hover:text-foreground">{over.length} finished or cancelled</summary>
                <ul className="divide-y">
                  {over.map((a) => (
                    <li key={a._id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                      <span>{a.patientId.name}</span>
                      <span className="flex items-center gap-2"><StatusBadge status={a.status} /><AppointmentActions appointment={a} /></span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </li>
        );
      })}
    </ul>
  );
}
