"use client";

import { Ban, CalendarClock, UserX } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { appointmentService } from "@/src/apiservice/appointmentService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { RowMenu } from "@/src/components/DataTable/RowMenu";
import { ConfirmDialog } from "@/src/components/shared/ConfirmDialog";
import { useAction } from "@/src/hooks/useAction";
import { formatDay, formatTime, today } from "@/src/lib/format";
import type { Appointment, AppointmentStatus } from "@/src/types/care.types";
import { MoveAppointment } from "./MoveAppointment";

type Change = { status: AppointmentStatus; reason?: string };

/** The next step of an appointment for this role, plus a menu for cancel and no-show. */
export function AppointmentActions({ appointment: a, onDark }: { appointment: Appointment; onDark?: boolean }) {
  const { can } = useAuth();
  const router = useRouter();
  const [cancelling, setCancelling] = useState(false);
  const [moving, setMoving] = useState(false);
  const isDoctor = can("consultation.write");
  const isDesk = can("appointment.manage");
  const visitUrl = `/dashboard/consultations/${a._id}`;
  const change = useAction(({ status, reason }: Change) => appointmentService.setStatus(a._id, status, reason), (_, { status }) => {
    setCancelling(false);
    if (status === "in_consultation") router.push(visitUrl);
  });
  const step = (status: AppointmentStatus, text: string) => (
    <Button size="sm" variant={onDark ? "secondary" : "default"} disabled={change.isPending} onClick={() => change.mutate({ status })}>
      {text}
    </Button>
  );

  if (!isDoctor && !isDesk) return null;
  const canCancel = ["requested", "confirmed", "checked_in"].includes(a.status);
  return (
    <>
      {a.status === "requested" && step("confirmed", "Confirm")}
      {isDesk && a.status === "confirmed" && a.date === today() && step("checked_in", "Check in")}
      {isDoctor && a.status === "checked_in" && step("in_consultation", "Start visit")}
      {isDoctor && a.status === "in_consultation" && (
        <Link href={visitUrl} className={buttonVariants({ size: "sm", variant: onDark ? "secondary" : "default" })}>
          Continue
        </Link>
      )}
      {can("record.view") && a.status === "completed" && (
        <Link href={visitUrl} className={buttonVariants({ size: "sm", variant: "outline" })}>
          Open visit
        </Link>
      )}
      {!onDark && <RowMenu
        label={`More for ${a.patientId.name}`}
        actions={[
          isDesk && ["requested", "confirmed"].includes(a.status) && { label: "Move to another time or doctor", icon: CalendarClock, onSelect: () => setMoving(true) },
          a.status === "confirmed" && a.date <= today() && { label: "Did not come", icon: UserX, onSelect: () => change.mutate({ status: "no_show" }) },
          canCancel && { label: "Cancel appointment", icon: Ban, onSelect: () => setCancelling(true), destructive: true },
        ]}
      />}
      {moving && <MoveAppointment appointment={a} onClose={() => setMoving(false)} />}
      <ConfirmDialog
        open={cancelling}
        onClose={() => setCancelling(false)}
        title="Cancel this appointment?"
        text={`${a.patientId.name} with ${a.doctorId.name}, ${formatDay(a.date)} at ${formatTime(a.time)}. The time becomes free for someone else.`}
        action="Cancel appointment"
        destructive
        reason={{ label: "Reason, shown to the patient" }}
        pending={change.isPending}
        onConfirm={(reason) => change.mutate({ status: "cancelled", ...(reason && { reason }) })}
      />
    </>
  );
}
