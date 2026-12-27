"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { CalendarDays, Download, Printer, ReceiptText, UserPlus, Wallet } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { reportService } from "@/src/apiservice/reportService";
import { DayBars } from "@/src/components/charts/DayBars";
import { RankedBars } from "@/src/components/charts/RankedBars";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { QueryView } from "@/src/components/shared/States";
import { StatTile } from "@/src/components/shared/StatTile";
import { statusText } from "@/src/components/shared/StatusBadge";
import { downloadCsv } from "@/src/lib/csv";
import { addDays, formatDate, money, today } from "@/src/lib/format";
import { methodName } from "@/src/lib/options";
import type { AppointmentStatus } from "@/src/types/care.types";
import type { Report } from "@/src/types/office.types";

function presets() {
  const now = today();
  const monthStart = `${now.slice(0, 7)}-01`;
  const lastMonthEnd = addDays(monthStart, -1);
  return [
    { name: "Today", from: now, to: now },
    { name: "Last 7 days", from: addDays(now, -6), to: now },
    { name: "This month", from: monthStart, to: now },
    { name: "Last month", from: `${lastMonthEnd.slice(0, 7)}-01`, to: lastMonthEnd },
  ];
}

const exportReport = (r: Report) =>
  downloadCsv(`shebaloy-report-${r.from}-to-${r.to}.csv`, [["Date", "Appointments", "New patients", "Money received (BDT)"], ...r.days.map((d) => [d.date, d.appointments, d.patients, d.revenue / 100]), ["Total", r.totals.appointments, r.totals.patients, r.totals.received / 100]]);

export function ReportPage() {
  const [range, setRange] = useState(() => presets()[2]!);
  const valid = range.from && range.to && range.from <= range.to;
  const query = useQuery({ queryKey: ["reports", range.from, range.to], queryFn: () => reportService.range(range.from, range.to), enabled: Boolean(valid), placeholderData: keepPreviousData });
  return (
    <>
      <PageHeader title="Reports" description={valid ? (range.from === range.to ? formatDate(range.from) : `${formatDate(range.from)} to ${formatDate(range.to)}`) : "Choose a first and last day."}>
        <div className="no-print flex flex-wrap gap-2">
          <Button variant="outline" disabled={!query.data} onClick={() => query.data && exportReport(query.data)}>
            <Download /> Excel (CSV)
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer /> Print
          </Button>
        </div>
      </PageHeader>
      <div className="no-print mb-6 flex flex-wrap items-center gap-2">
        {presets().map((p) => {
          const active = p.from === range.from && p.to === range.to;
          return (
            <button key={p.name} type="button" aria-pressed={active} onClick={() => setRange(p)} className={cn("h-10 rounded-full border px-4 font-medium transition-colors", active ? "border-primary bg-primary text-white" : "border-input bg-card hover:border-primary")}>
              {p.name}
            </button>
          );
        })}
        <Input type="date" aria-label="First day" value={range.from} max={range.to} onChange={(e) => setRange({ ...range, from: e.target.value })} className="w-40" />
        <Input type="date" aria-label="Last day" value={range.to} min={range.from} onChange={(e) => setRange({ ...range, to: e.target.value })} className="w-40" />
      </div>
      <QueryView query={query}>
        {(r) => (
          <div className={cn("space-y-6 transition-opacity", query.isPlaceholderData && "opacity-60")}>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              <StatTile icon={Wallet} label="Money received" value={money(r.totals.received)} detail={r.totals.refunded ? `after ${money(r.totals.refunded)} refunded` : undefined} />
              <StatTile icon={ReceiptText} label="Billed" value={money(r.totals.billed)} detail={`${r.totals.bills} bills, ${money(r.totals.due)} still due`} />
              <StatTile icon={CalendarDays} label="Appointments" value={r.totals.appointments} detail={`${r.byStatus.completed ?? 0} finished`} />
              <StatTile icon={UserPlus} label="New patients" value={r.totals.patients} />
            </div>
            {r.days.length > 1 && (
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <Panel title="Money received each day">
                  <DayBars title="Money received each day" days={r.days.map((d) => ({ date: d.date, value: d.revenue }))} format={money} />
                </Panel>
                <Panel title="Appointments each day">
                  <DayBars title="Appointments each day" days={r.days.map((d) => ({ date: d.date, value: d.appointments }))} />
                </Panel>
              </div>
            )}
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
              <Panel title="By department">
                <RankedBars items={r.byDepartment.map((d) => ({ name: d.name, value: d.count }))} />
              </Panel>
              <Panel title="How people paid">
                <RankedBars items={r.methods.map((m) => ({ name: methodName(m.method), value: m.amount }))} format={money} />
              </Panel>
              <Panel title="What became of appointments">
                <RankedBars items={(Object.entries(r.byStatus) as [AppointmentStatus, number][]).sort((a, b) => b[1] - a[1]).map(([s, value]) => ({ name: statusText(s), value }))} />
              </Panel>
            </div>
            <Panel title="Doctors">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-sm text-muted-foreground">
                    <th scope="col" className="pb-2 font-medium">Doctor</th>
                    <th scope="col" className="pb-2 text-right font-medium">Appointments</th>
                    <th scope="col" className="pb-2 text-right font-medium">Finished</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {r.byDoctor.map((d) => (
                    <tr key={d.name}>
                      <td className="py-2.5 font-medium">{d.name}</td>
                      <td className="py-2.5 text-right tabular-nums">{d.visits}</td>
                      <td className="py-2.5 text-right tabular-nums">{d.completed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
          </div>
        )}
      </QueryView>
    </>
  );
}
