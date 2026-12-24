"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { appointmentService } from "@/src/apiservice/appointmentService";
import { ConfirmDialog } from "@/src/components/shared/ConfirmDialog";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { EmptyState, QueryView } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { useAction } from "@/src/hooks/useAction";
import { formatDay, formatTime } from "@/src/lib/format";
import type { Appointment } from "@/src/types/care.types";

export const isOpen = (a: Appointment) => !["completed", "cancelled", "no_show"].includes(a.status);

export function MyAppointments() {
  const [cancelling, setCancelling] = useState<Appointment | null>(null);
  const query = useQuery({ queryKey: ["appointments", "me"], queryFn: appointmentService.mine });
  const cancel = useAction(appointmentService.cancelMine, () => setCancelling(null));
  const rows = (items: Appointment[]) => (
    <ul className="divide-y">
      {items.map((a) => (
        <li key={a._id} className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0">
          <div className="min-w-52 flex-1">
            <p className="font-display text-lg font-semibold text-foreground">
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
        <Link href="/patient-portal/doctors" className={buttonVariants()}>
          <CalendarPlus /> Book appointment
        </Link>
      </PageHeader>
      <QueryView query={query}>
        {(all) => {
          const upcoming = all.filter(isOpen).reverse();
          const past = all.filter((a) => !isOpen(a));
          return (
            <div className="space-y-6">
              <Panel title="Coming up">{upcoming.length ? rows(upcoming) : <EmptyState title="Nothing booked" text="Choose a doctor and a free time to book your next visit." />}</Panel>
              {past.length > 0 && <Panel title="Earlier">{rows(past)}</Panel>}
            </div>
          );
        }}
      </QueryView>
      <ConfirmDialog open={Boolean(cancelling)} onClose={() => setCancelling(null)} title="Cancel this appointment?" text={cancelling ? `${cancelling.doctorId.name}, ${formatDay(cancelling.date)} at ${formatTime(cancelling.time)}. Someone else can then take this time.` : ""} action="Cancel appointment" destructive pending={cancel.isPending} onConfirm={() => cancelling && cancel.mutate(cancelling._id)} />
    </>
  );
}
