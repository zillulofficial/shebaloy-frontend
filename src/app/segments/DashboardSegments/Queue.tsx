import { AppointmentActions } from "@/src/app/segments/AppointmentPageSegments/AppointmentActions";
import { EmptyState } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { formatTime, shortDate } from "@/src/lib/format";
import type { Appointment } from "@/src/types/care.types";

type Props = { appointments: Appointment[]; showDoctor?: boolean; showDate?: boolean; empty: string };

/** Appointments in time order, each with its next step. */
export function Queue({ appointments, showDoctor, showDate, empty }: Props) {
  if (!appointments.length) return <EmptyState title={empty} />;
  return (
    <ol className="divide-y">
      {appointments.map((a) => (
        <li key={a._id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-3 first:pt-0 last:pb-0">
          <div className="w-20 shrink-0">
            <p className="font-display font-semibold text-foreground tabular-nums">{formatTime(a.time)}</p>
            <p className="text-sm text-muted-foreground">{showDate ? shortDate(a.date) : a.token ? `Queue ${a.token}` : "Not here yet"}</p>
          </div>
          <div className="min-w-40 flex-1">
            <p className="font-semibold">{a.patientId.name}</p>
            <p className="text-sm text-muted-foreground">{showDoctor ? a.doctorId.name : a.reason || a.patientId.patientNo}</p>
          </div>
          <StatusBadge status={a.status} />
          <div className="flex gap-2 empty:hidden">
            <AppointmentActions appointment={a} />
          </div>
        </li>
      ))}
    </ol>
  );
}
