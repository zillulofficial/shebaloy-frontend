import { Banknote, CalendarDays, Stethoscope, Users } from "lucide-react";
import Link from "next/link";
import { DayBars } from "@/src/components/charts/DayBars";
import { RankedBars } from "@/src/components/charts/RankedBars";
import { Panel } from "@/src/components/shared/Panel";
import { StatTile } from "@/src/components/shared/StatTile";
import { formatMoment, money } from "@/src/lib/format";
import type { AdminDashboard } from "@/src/types/office.types";
import { Queue } from "./Queue";

const more = "text-sm font-semibold text-primary hover:underline";

export function AdminHome({ data }: { data: AdminDashboard }) {
  const { report, beds, unpaid, activity } = data;
  const done = data.queue.filter((a) => a.status === "completed").length;
  const recent = report.days.slice(-14);
  const now = recent.at(-1);
  // The number of patients at the end of each day, counted back from now
  const patientTotals = recent.map((_, i) => data.patients - recent.slice(i + 1).reduce((sum, d) => sum + d.patients, 0));
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
        <StatTile icon={Users} label="Patients" value={data.patients} trend={patientTotals} href="/dashboard/patients" />
        <StatTile icon={Stethoscope} label="Doctors" value={data.doctors} detail={`in ${data.departments} departments`} href="/dashboard/doctors" />
        <StatTile icon={CalendarDays} label="Appointments today" value={now?.appointments ?? 0} detail={`${done} finished`} trend={recent.map((d) => d.appointments)} href="/dashboard/appointments" />
        <StatTile icon={Banknote} label="Money received today" value={money(now?.revenue ?? 0)} trend={recent.map((d) => d.revenue)} format={money} href="/dashboard/reports" />
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Money received" description={`${money(report.totals.received)} in 30 days`} className="xl:col-span-2">
          <DayBars title="Money received each day" days={report.days.map((d) => ({ date: d.date, value: d.revenue }))} format={money} className="xl:h-72" />
        </Panel>
        <Panel title="Appointments by department" description="Last 30 days">
          <RankedBars items={report.byDepartment.map((d) => ({ name: d.name, value: d.count }))} />
        </Panel>
      </div>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <Panel title="Today's appointments" className="xl:col-span-2" action={<Link href="/dashboard/appointments" className={more}>See all</Link>}>
          <Queue appointments={data.queue} showDoctor empty="No appointments today" />
        </Panel>
        <div className="grid gap-6">
          <Panel title="Beds in use" action={<Link href="/dashboard/rooms" className={more}>Rooms</Link>}>
            <p className="text-kpi font-semibold tabular-nums">
              {beds.used} <span className="text-base font-normal text-muted-foreground">of {beds.total} beds</span>
            </p>
            <div aria-hidden className="mt-3 h-2 overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-primary" style={{ width: `${beds.total ? (beds.used / beds.total) * 100 : 0}%` }} />
            </div>
          </Panel>
          <Panel title="Still to collect" action={<Link href="/dashboard/billing" className={more}>Bills</Link>}>
            <p className="text-kpi font-semibold tabular-nums">{money(unpaid.due)}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {unpaid.count} open {unpaid.count === 1 ? "bill" : "bills"}
            </p>
          </Panel>
          {activity && (
            <Panel title="Latest activity" action={<Link href="/dashboard/audit-log" className={more}>Audit log</Link>}>
              {activity.length ? (
                <ol className="space-y-4">
                  {activity.map((a) => (
                    <li key={a._id}>
                      <p>{a.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {a.actorName}, {formatMoment(a.createdAt)}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-muted-foreground">Nothing has changed yet.</p>
              )}
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
