"use client";

import { useQuery } from "@tanstack/react-query";
import { FlaskConical, Pill, ReceiptText } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { appointmentService } from "@/src/apiservice/appointmentService";
import { billingService } from "@/src/apiservice/billingService";
import { patientService } from "@/src/apiservice/patientService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { Panel } from "@/src/components/shared/Panel";
import { QueryView } from "@/src/components/shared/States";
import { StatTile } from "@/src/components/shared/StatTile";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { formatDate, formatDay, formatTime, money } from "@/src/lib/format";
import { isOpen } from "./MyAppointments";

export function PortalHome() {
  const { user } = useAuth();
  const appointments = useQuery({ queryKey: ["appointments", "me"], queryFn: appointmentService.mine, refetchInterval: 60_000 });
  const record = useQuery({ queryKey: ["record", "me"], queryFn: patientService.myRecord });
  const bills = useQuery({ queryKey: ["billing", "me"], queryFn: billingService.mine });
  const open = bills.data?.items.filter((i) => i.status === "unpaid" || i.status === "partial") ?? [];
  const visits = record.data?.consultations ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight text-foreground">Hello, {user?.name}</h1>
      <QueryView query={appointments} rows={2}>
        {(all) => {
          const next = all.filter(isOpen).at(-1);
          return (
            <section className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-deep p-6 text-white sm:p-8">
              {next ? (
                <>
                  <div>
                    <p className="mb-1 text-white/85">Your next visit</p>
                    <h2 className="text-2xl font-bold">
                      {formatDay(next.date)}, {formatTime(next.time)}
                    </h2>
                    <p className="mt-1 mb-3 text-white/80">
                      {next.doctorId.name}, {next.departmentId.name}
                      {next.doctorId.chamber && `, ${next.doctorId.chamber}`}
                    </p>
                    <StatusBadge status={next.status} />
                  </div>
                  {next.token ? (
                    <div className="grid size-28 place-content-center rounded-2xl bg-white text-center text-deep">
                      <span className="text-sm">Queue number</span>
                      <span className="font-display text-5xl leading-none font-bold">{next.token}</span>
                    </div>
                  ) : (
                    <Link href="/patient-portal/appointments" className={buttonVariants({ variant: "secondary", size: "lg" })}>
                      See appointments
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <div>
                    <h2 className="text-2xl font-bold">You have no visit booked</h2>
                    <p className="mt-1 text-white/80">Choose a doctor and see the free times.</p>
                  </div>
                  <Link href="/patient-portal/doctors" className={buttonVariants({ variant: "secondary", size: "lg" })}>
                    Find a doctor
                  </Link>
                </>
              )}
            </section>
          );
        }}
      </QueryView>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile icon={Pill} label="Prescriptions" value={record.data?.prescriptions.length ?? "…"} href="/patient-portal/prescriptions" />
        <StatTile icon={FlaskConical} label="Lab reports ready" value={record.data?.labOrders.filter((o) => o.status === "completed").length ?? "…"} href="/patient-portal/lab-reports" />
        <StatTile icon={ReceiptText} label="To pay" value={bills.data ? money(open.reduce((sum, i) => sum + i.due, 0)) : "…"} detail={open.length ? `${open.length} open ${open.length === 1 ? "bill" : "bills"}` : undefined} href="/patient-portal/billing" attention={open.length > 0} />
      </div>
      {visits.length > 0 && (
        <Panel title="Recent visits" action={<Link href="/patient-portal/history" className="font-semibold text-primary hover:underline">Full history</Link>}>
          <ul className="divide-y">
            {visits.slice(0, 3).map((v) => (
              <li key={v._id} className="py-3 first:pt-0 last:pb-0">
                <p className="font-semibold">{v.diagnosis}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(v.date)}, {v.doctorId.name}
                </p>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}
