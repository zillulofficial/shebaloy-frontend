import { Banknote, BedDouble, CalendarDays, Clock, ReceiptText } from "lucide-react";
import { Panel } from "@/src/components/shared/Panel";
import { StatTile } from "@/src/components/shared/StatTile";
import { money } from "@/src/lib/format";
import { methodName } from "@/src/lib/options";
import type { DeskDashboard } from "@/src/types/office.types";
import { Queue } from "./Queue";

/** Reception, nurses and accounts. Each gets the parts their role may see. */
export function DeskHome({ data: { queue, requests, beds, unpaid, received } }: { data: DeskDashboard }) {
  const here = queue?.filter((a) => a.status === "checked_in").length;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-6 xl:grid-cols-4">
        {requests && <StatTile icon={Clock} label="Requests to confirm" value={requests.length} attention={requests.length > 0} />}
        {queue && <StatTile icon={CalendarDays} label="Appointments today" value={queue.length} detail={`${here} in the waiting room`} href="/dashboard/appointments" />}
        {beds && <StatTile icon={BedDouble} label="Free beds" value={beds.total - beds.used} detail={`of ${beds.total}`} href="/dashboard/rooms" />}
        {unpaid && <StatTile icon={ReceiptText} label="Still to collect" value={money(unpaid.due)} detail={`${unpaid.count} open bills`} href="/dashboard/billing" />}
        {received && !requests && <StatTile icon={Banknote} label="Received today" value={money(received.reduce((sum, r) => sum + r.amount, 0))} detail={received.map((r) => `${methodName(r.method)} ${money(r.amount)}`).join(", ")} />}
      </div>
      <div className="grid grid-cols-1 items-start gap-6 2xl:grid-cols-2">
        {requests && (
          <Panel title="Requests from patients" description="Booked online, waiting for you to confirm">
            <Queue appointments={requests} showDoctor showDate empty="No requests waiting" />
          </Panel>
        )}
        {queue && (
          <Panel title="Today">
            <Queue appointments={queue} showDoctor empty="No appointments today" />
          </Panel>
        )}
      </div>
    </div>
  );
}
