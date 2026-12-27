"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { appointmentService } from "@/src/apiservice/appointmentService";
import { ConfirmDialog } from "@/src/components/shared/ConfirmDialog";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { EmptyState, QueryView } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { useAction } from "@/src/hooks/useAction";
import { formatDay, formatTime, shortDate } from "@/src/lib/format";
import type { Appointment } from "@/src/types/care.types";

export const isOpen = (a: Appointment) => !["completed", "cancelled", "no_show"].includes(a.status);

export function MyAppointments() {
  const [cancelling, setCancelling] = useState<Appointment | null>(null);
  const query = useQuery({ queryKey: ["appointments", "me"], queryFn: appointmentService.mine });
  const cancel = useAction(appointmentService.cancelMine, () => setCancelling(null));
  const rows = (items: Appointment[]) => (
    <ul className="space-y-3">
      {items.map((a) => (
        <li key={a._id} className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-3xl bg-card p-5 shadow-card">
          <span aria-hidden className={cn("grid size-18 shrink-0 place-content-center rounded-2xl text-center font-display leading-none", isOpen(a) ? "bg-deep text-white" : "bg-muted text-muted-foreground")}>
            <span className="text-3xl font-extrabold">{shortDate(a.date).split(" ")[0]}</span>
            <span className="mt-1 text-sm font-semibold">{shortDate(a.date).split(" ")[1]}</span>
          </span>
          <div className="min-w-52 flex-1">
            <p className="font-display text-xl font-bold text-ink">
              {formatDay(a.date)}, {formatTime(a.time)}
            </p>
            <p className="text-muted-foreground">
              {a.doctorId.name}, {a.departmentId.name}
              {a.doctorId.chamber && `, ${a.doctorId.chamber}`}
            </p>
            {a.cancelReason && <p className="text-sm">Reason: {a.cancelReason}</p>}
          </div>
          {a.token && isOpen(a) && <span className="font-semibold">Queue number {a.token}</span>}
          <StatusBadge status={a.status} />
          {["requested", "confirmed"].includes(a.status) && (
            <Button variant="outline" size="sm" onClick={() => setCancelling(a)}>
              Cancel
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <PageHeader title="Your appointments">
        <Link href="/patient-portal/doctors" className={buttonVariants({ variant: "coral", size: "lg", round: true, className: "font-semibold" })}>
          <CalendarPlus /> Book appointment
        </Link>
      </PageHeader>
      <QueryView query={query}>
        {(all) => {
          const upcoming = all.filter(isOpen).reverse();
          const past = all.filter((a) => !isOpen(a));
          return (
            <div className="max-w-4xl space-y-8">
              <section>
                <h2 className="mb-3 text-xl font-bold text-ink">Coming up</h2>
                {upcoming.length ? rows(upcoming) : <EmptyState title="Nothing booked" text="Choose a doctor and a free time to book your next visit." />}
              </section>
              {past.length > 0 && (
                <section>
                  <h2 className="mb-3 text-xl font-bold text-ink">Earlier</h2>
                  {rows(past)}
                </section>
              )}
            </div>
          );
        }}
      </QueryView>
      <ConfirmDialog open={Boolean(cancelling)} onClose={() => setCancelling(null)} title="Cancel this appointment?" text={cancelling ? `${cancelling.doctorId.name}, ${formatDay(cancelling.date)} at ${formatTime(cancelling.time)}. Someone else can then take this time.` : ""} action="Cancel appointment" destructive pending={cancel.isPending} onConfirm={() => cancelling && cancel.mutate(cancelling._id)} />
    </>
  );
}
