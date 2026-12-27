import { CalendarDays, FlaskConical, Users } from "lucide-react";
import { Panel } from "@/src/components/shared/Panel";
import { StatTile } from "@/src/components/shared/StatTile";
import type { DoctorDashboard } from "@/src/types/office.types";
import { CurrentPatient } from "./CurrentPatient";
import { Queue, queueOrder } from "./Queue";

export function DoctorHome({ data }: { data: DoctorDashboard }) {
  const list = queueOrder(data.queue);
  const current = list.find((a) => a.status === "in_consultation" || a.status === "checked_in");
  const waiting = list.filter((a) => a.status === "checked_in").length;
  return (
    <div className="space-y-6">
      <CurrentPatient appointment={current} />
      <Panel title="Today" description={`${waiting} waiting, ${list.filter((a) => a.status === "completed").length} finished`}>
        <Queue appointments={list.filter((a) => a !== current)} empty={current ? "Nobody else today" : "No appointments today"} />
      </Panel>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile icon={CalendarDays} label="Coming up after today" value={data.upcoming} href="/dashboard/appointments" />
        <StatTile icon={Users} label="Your patients" value={data.patients} href="/dashboard/patients" />
        <StatTile icon={FlaskConical} label="Lab results to come" value={data.pendingLab} href="/dashboard/lab" />
      </div>
    </div>
  );
}
