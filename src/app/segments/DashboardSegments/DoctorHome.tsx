import { CalendarDays, FlaskConical, Users } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { AppointmentActions } from "@/src/app/segments/AppointmentPageSegments/AppointmentActions";
import { Panel } from "@/src/components/shared/Panel";
import { StatTile } from "@/src/components/shared/StatTile";
import { age, formatTime } from "@/src/lib/format";
import type { DoctorDashboard } from "@/src/types/office.types";
import { Queue } from "./Queue";

export function DoctorHome({ data }: { data: DoctorDashboard }) {
  const waiting = data.queue.filter((a) => a.status === "checked_in").sort((a, b) => (a.token ?? 0) - (b.token ?? 0));
  const next = data.queue.find((a) => a.status === "in_consultation") ?? waiting[0];
  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-deep p-6 text-white sm:p-8">
        {next ? (
          <>
            <div className="flex items-center gap-6">
              <div className="grid size-24 shrink-0 place-content-center rounded-2xl bg-white text-center text-deep">
                <span className="text-sm">Queue</span>
                <span className="font-display text-4xl leading-none font-bold">{next.token}</span>
              </div>
              <div>
                <p className="text-white/85">{next.status === "in_consultation" ? "With you now" : "Next patient"}</p>
                <h2 className="text-2xl font-bold">{next.patientId.name}</h2>
                <p className="text-white/80">
                  {age(next.patientId.dateOfBirth)}, {next.patientId.gender}. {formatTime(next.time)}
                  {next.reason && `. ${next.reason}`}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-foreground">
              <Link href={`/dashboard/patients/${next.patientId._id}`} className={buttonVariants({ variant: "outline" })}>
                Medical history
              </Link>
              <AppointmentActions appointment={next} onDark />
            </div>
          </>
        ) : (
          <div>
            <h2 className="text-2xl font-bold">Nobody is waiting right now</h2>
            <p className="text-white/80">Patients appear here as soon as reception checks them in.</p>
          </div>
        )}
      </section>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile icon={CalendarDays} label="Coming up after today" value={data.upcoming} href="/dashboard/appointments" />
        <StatTile icon={Users} label="Your patients" value={data.patients} href="/dashboard/patients" />
        <StatTile icon={FlaskConical} label="Lab results to come" value={data.pendingLab} href="/dashboard/lab" />
      </div>
      <Panel title="Today" description={`${waiting.length} waiting, ${data.queue.filter((a) => a.status === "completed").length} finished`}>
        <Queue appointments={data.queue} empty="No appointments today" />
      </Panel>
    </div>
  );
}
