"use client";

import { useQuery } from "@tanstack/react-query";
import { FlaskConical, Pill, ReceiptText } from "lucide-react";
import Link from "next/link";
import { appointmentService } from "@/src/apiservice/appointmentService";
import { billingService } from "@/src/apiservice/billingService";
import { patientService } from "@/src/apiservice/patientService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { ErrorState, QueryView } from "@/src/components/shared/States";
import { formatDate, money } from "@/src/lib/format";
import { isOpen } from "./MyAppointments";
import { PortalTile } from "./PortalTile";
import { SkyGreeting } from "./SkyGreeting";
import { VisitTicket } from "./VisitTicket";

export function PortalHome() {
  const { user } = useAuth();
  const appointments = useQuery({ queryKey: ["appointments", "me"], queryFn: appointmentService.mine, refetchInterval: 60_000 });
  const record = useQuery({ queryKey: ["record", "me"], queryFn: patientService.myRecord });
  const bills = useQuery({ queryKey: ["billing", "me"], queryFn: billingService.mine });
  const open = bills.data?.items.filter((i) => i.status === "unpaid" || i.status === "partial") ?? [];
  const latest = record.data?.prescriptions[0];
  const ready = record.data?.labOrders.filter((o) => o.status === "completed").length;
  const visits = record.data?.consultations.slice(0, 3) ?? [];
  const failed = [record, bills].find((q) => q.isError && !q.data);

  return (
    <div className="space-y-6">
      <SkyGreeting name={user?.name} />
      <QueryView query={appointments} rows={3}>
        {(all) => <VisitTicket visit={all.filter(isOpen).at(-1)} />}
      </QueryView>
      {failed && <ErrorState error={failed.error} retry={() => void failed.refetch()} />}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <PortalTile icon={Pill} color="bg-peach" label="Prescriptions" value={record.data?.prescriptions.length ?? "…"} next={latest ? "Open the latest" : "See prescriptions"} href={latest ? `/patient-portal/prescriptions/${latest._id}` : "/patient-portal/prescriptions"} />
        <PortalTile icon={FlaskConical} color="bg-sky" label="Lab reports ready" value={ready ?? "…"} next={ready ? "Read the results" : "See lab tests"} href="/patient-portal/lab-reports" />
        <PortalTile icon={ReceiptText} color="bg-mint/40" label={open.length ? `To pay, ${open.length} open ${open.length === 1 ? "bill" : "bills"}` : "To pay"} value={bills.data ? money(open.reduce((sum, i) => sum + i.due, 0)) : "…"} next={open.length ? "See what to pay" : "See your bills"} href={open.length === 1 ? `/patient-portal/billing/${open[0]._id}` : "/patient-portal/billing"} />
      </div>
      {visits.length > 0 && (
        <section className="rounded-3xl bg-card p-6 shadow-card sm:p-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold text-ink">Recent visits</h2>
            <Link href="/patient-portal/history" className="font-semibold text-primary hover:underline">
              Full history
            </Link>
          </div>
          <ol className="relative space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-0.5 before:bg-mint">
            {visits.map((v) => (
              <li key={v._id} className="relative pl-8">
                <span aria-hidden className="absolute top-1.5 left-0 size-3 rounded-full bg-primary ring-4 ring-card" />
                <p className="text-lg font-semibold">{v.diagnosis}</p>
                <p className="text-muted-foreground">
                  {formatDate(v.date)}, {v.doctorId.name}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
