"use client";

import { useQuery } from "@tanstack/react-query";
import { Pill } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { patientService } from "@/src/apiservice/patientService";
import { LabResults } from "@/src/app/segments/LabPageSegments/LabResults";
import { MedicalRecordView, ReportFiles } from "@/src/app/segments/PatientPageSegments/MedicalRecordView";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { EmptyState, QueryView } from "@/src/components/shared/States";
import { momentDate } from "@/src/lib/format";

const useMyRecord = () => useQuery({ queryKey: ["record", "me"], queryFn: patientService.myRecord });

export function MyPrescriptions() {
  const query = useMyRecord();
  return (
    <>
      <PageHeader title="Your prescriptions" />
      <QueryView query={query}>
        {({ prescriptions }) =>
          prescriptions.length ? (
            <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {prescriptions.map((p) => (
                <li key={p._id} className="flex flex-col rounded-2xl border bg-card shadow-card p-5">
                  <p className="text-sm text-muted-foreground">{momentDate(p.createdAt)}, {p.doctorId.name}</p>
                  <h2 className="mb-3 text-lg font-semibold text-foreground">{p.diagnosis}</h2>
                  <ul className="mb-4 space-y-1.5">
                    {p.medicines.map((m, i) => (
                      <li key={i}>
                        <span className="font-medium">{m.name}</span>
                        <span className="block text-sm text-muted-foreground">{[m.dose, m.frequency, m.instructions, m.duration && `for ${m.duration}`].filter(Boolean).join(", ")}</span>
                      </li>
                    ))}
                  </ul>
                  <Link href={`/patient-portal/prescriptions/${p._id}`} className={buttonVariants({ variant: "outline", className: "mt-auto self-start" })}>
                    Open and print
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon={Pill} title="No prescriptions yet" text="After a visit, your prescription is here straight away." />
          )
        }
      </QueryView>
    </>
  );
}

export function MyLabReports() {
  const query = useMyRecord();
  return (
    <>
      <PageHeader title="Your lab reports" description="Talk to your doctor about what a result means for you." />
      <QueryView query={query}>
        {({ labOrders, documents }) => (
          <div className="space-y-6">
            <Panel title="Laboratory tests"><LabResults orders={labOrders} /></Panel>
            <Panel title="Uploaded reports"><ReportFiles files={documents} /></Panel>
          </div>
        )}
      </QueryView>
    </>
  );
}

export function MyHistory() {
  const query = useMyRecord();
  return (
    <>
      <PageHeader title="Your medical history" />
      <Panel>
        <QueryView query={query}>{(record) => <MedicalRecordView record={record} prescriptionBase="/patient-portal/prescriptions" />}</QueryView>
      </Panel>
    </>
  );
}
