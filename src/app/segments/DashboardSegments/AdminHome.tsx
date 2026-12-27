import { Banknote, CalendarDays, Stethoscope, Users } from "lucide-react";
import Link from "next/link";
import { BedRing } from "@/src/components/charts/BedRing";
import { DayBars } from "@/src/components/charts/DayBars";
import { RankedBars } from "@/src/components/charts/RankedBars";
import { useFirstToday } from "@/src/components/motion/CountUp";
import { Panel } from "@/src/components/shared/Panel";
import { StatTile } from "@/src/components/shared/StatTile";
import { formatMoment, money } from "@/src/lib/format";
import type { AdminDashboard } from "@/src/types/office.types";
import { Queue, queueOrder } from "./Queue";

/** Enough rows to see who is next. The rest is one click away. */
const SHOWN = 9;
const more = "text-sm font-semibold text-primary hover:underline";

export function AdminHome({ data }: { data: AdminDashboard }) {
  const first = useFirstToday("overview");
  const { report, beds, unpaid, activity } = data;
  const done = data.queue.filter((a) => a.status === "completed").length;
  const recent = report.days.slice(-14);
  const now = recent.at(-1);
  // The number of patients at the end of each day, counted back from now
  const patientTotals = recent.map((_, i) => data.patients - recent.slice(i + 1).reduce((sum, d) => sum + d.patients, 0));
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <StatTile lead icon={Banknote} label="Money received today" value={now?.revenue ?? 0} count={first} trend={recent.map((d) => d.revenue)} format={money} href="/dashboard/reports" className="max-xl:col-span-2" />
        <StatTile icon={Users} label="Patients" value={data.patients} count={first} trend={patientTotals} href="/dashboard/patients" />
        <StatTile icon={Stethoscope} label="Doctors" value={data.doctors} count={first} detail={`in ${data.departments} departments`} href="/dashboard/doctors" />
        <StatTile icon={CalendarDays} label="Appointments today" className="max-xl:col-span-2" value={now?.appointments ?? 0} count={first} detail={`${done} finished`} trend={recent.map((d) => d.appointments)} href="/dashboard/appointments" />
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Money received" description={`${money(report.totals.received)} in 30 days`} className="xl:col-span-2">
          <DayBars title="Money received each day" days={report.days.map((d) => ({ date: d.date, value: d.revenue }))} format={money} grow={first} className="h-56 xl:h-80" />
        </Panel>
        <Panel title="Appointments by department" description="Last 30 days">
          <RankedBars grow={first} items={report.byDepartment.map((d) => ({ name: d.name, value: d.count }))} />
        </Panel>
      </div>
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
        <Panel title="Today's appointments" description={data.queue.length > SHOWN ? `The next ${SHOWN} of ${data.queue.length}` : undefined} className="xl:col-span-2" action={<Link href="/dashboard/appointments" className={more}>See all</Link>}>
          <Queue appointments={queueOrder(data.queue).slice(0, SHOWN)} showDoctor empty="No appointments today" />
        </Panel>
        <div className="grid gap-6">
          <Panel title="Beds in use" action={<Link href="/dashboard/rooms" className={more}>Rooms</Link>}>
            <BedRing used={beds.used} total={beds.total} />
          </Panel>
          <Panel title="Still to collect" action={<Link href="/dashboard/billing" className={more}>Bills</Link>}>
            <p className="font-display text-kpi font-bold tabular-nums">{money(unpaid.due)}</p>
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
