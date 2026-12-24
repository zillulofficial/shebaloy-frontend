import { BedDouble, CalendarDays, ReceiptText, Stethoscope, Users } from "lucide-react";
import { DayBars } from "@/src/components/charts/DayBars";
import { RankedBars } from "@/src/components/charts/RankedBars";
import { Panel } from "@/src/components/shared/Panel";
import { StatTile } from "@/src/components/shared/StatTile";
import { money, today } from "@/src/lib/format";
import type { AdminDashboard } from "@/src/types/office.types";
import { Queue } from "./Queue";

export function AdminHome({ data }: { data: AdminDashboard }) {
  const { report, beds, unpaid } = data;
  const done = data.queue.filter((a) => a.status === "completed").length;
  const received = report.days.find((d) => d.date === today())?.revenue ?? 0;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-5">
        <StatTile icon={CalendarDays} label="Appointments today" value={data.queue.length} detail={`${done} finished`} href="/dashboard/appointments" />
        <StatTile icon={Users} label="Patients" value={data.patients} detail={`${report.totals.patients} new in 30 days`} href="/dashboard/patients" />
        <StatTile icon={Stethoscope} label="Doctors" value={data.doctors} href="/dashboard/doctors" />
        <StatTile icon={BedDouble} label="Beds in use" value={`${beds.used} of ${beds.total}`} href="/dashboard/rooms" />
        <StatTile icon={ReceiptText} label="Still to collect" value={money(unpaid.due)} detail={`${unpaid.count} open bills`} href="/dashboard/billing" attention={unpaid.count > 0} />
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Panel title="Money received" description={`${money(report.totals.received)} in 30 days, ${money(received)} today`} className="xl:col-span-2">
          <DayBars title="Money received each day" days={report.days.map((d) => ({ date: d.date, value: d.revenue }))} format={money} className="xl:h-72" />
        </Panel>
        <Panel title="Appointments by department" description="Last 30 days">
          <RankedBars items={report.byDepartment.map((d) => ({ name: d.name, value: d.count }))} />
        </Panel>
      </div>
      <Panel title="Today's appointments">
        <Queue appointments={data.queue} showDoctor empty="No appointments today" />
      </Panel>
    </div>
  );
}
