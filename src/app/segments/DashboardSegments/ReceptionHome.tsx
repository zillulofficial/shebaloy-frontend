import { BedDouble, CalendarDays, Clock, ReceiptText } from "lucide-react";
import { Panel } from "@/src/components/shared/Panel";
import { StatTile } from "@/src/components/shared/StatTile";
import { money } from "@/src/lib/format";
import type { DeskDashboard } from "@/src/types/office.types";
import { Queue } from "./Queue";

export function ReceptionHome({ data }: { data: DeskDashboard }) {
  const here = data.queue.filter((a) => a.status === "checked_in").length;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile icon={Clock} label="Requests to confirm" value={data.requests.length} attention={data.requests.length > 0} />
        <StatTile icon={CalendarDays} label="Appointments today" value={data.queue.length} detail={`${here} in the waiting room`} href="/dashboard/appointments" />
        <StatTile icon={BedDouble} label="Free beds" value={data.beds.total - data.beds.used} detail={`of ${data.beds.total}`} href="/dashboard/rooms" />
        <StatTile icon={ReceiptText} label="Still to collect" value={money(data.unpaid.due)} detail={`${data.unpaid.count} open bills`} href="/dashboard/billing" />
      </div>
      <div className="grid grid-cols-1 items-start gap-6 2xl:grid-cols-2">
        <Panel title="Requests from patients" description="Booked online, waiting for you to confirm">
          <Queue appointments={data.requests} showDoctor showDate empty="No requests waiting" />
        </Panel>
        <Panel title="Today">
          <Queue appointments={data.queue} showDoctor empty="No appointments today" />
        </Panel>
      </div>
    </div>
  );
}
