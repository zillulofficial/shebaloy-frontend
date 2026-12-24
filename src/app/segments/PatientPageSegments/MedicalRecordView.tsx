"use client";

import { FileText, Pill } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { careService } from "@/src/apiservice/careService";
import { LabResults } from "@/src/app/segments/LabPageSegments/LabResults";
import { EmptyState } from "@/src/components/shared/States";
import { fileSize, formatDate, momentDate } from "@/src/lib/format";
import type { MedicalRecord, ReportFile } from "@/src/types/care.types";

const VITALS = [["bloodPressure", "BP", ""], ["pulse", "Pulse", "/min"], ["temperature", "Temp", "°F"], ["weight", "Weight", "kg"], ["oxygen", "SpO2", "%"]] as const;

export function ReportFiles({ files }: { files: ReportFile[] }) {
  if (!files.length) return <EmptyState title="No uploaded reports" text="Scans and papers added by a doctor appear here." />;
  return (
    <ul className="divide-y">
      {files.map((f) => (
        <li key={f._id}>
          <a href={careService.reportUrl(f._id)} target="_blank" rel="noopener" className="flex items-center gap-3 py-3 hover:underline">
            <FileText className="size-5 shrink-0 text-primary" aria-hidden />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{f.title}</span>
              <span className="text-sm text-muted-foreground">{momentDate(f.createdAt)}, {f.uploadedBy}, {fileSize(f.size)}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The whole history, shared by the staff side and the patient portal. */
export function MedicalRecordView({ record, prescriptionBase }: { record: MedicalRecord; prescriptionBase: string }) {
  const tabs = [
    { key: "visits", label: "Visits", count: record.consultations.length },
    { key: "lab", label: "Lab", count: record.labOrders.length },
    { key: "files", label: "Reports", count: record.documents.length },
  ] as const;
  const [tab, setTab] = useState<(typeof tabs)[number]["key"]>("visits");
  const prescriptionFor = (c: MedicalRecord["consultations"][number]) => record.prescriptions.find((p) => p.doctorId._id === c.doctorId._id && momentKey(p.createdAt) === c.date);

  return (
    <>
      <div role="group" aria-label="Part of the history" className="mb-5 flex gap-1 rounded-xl bg-muted p-1">
        {tabs.map((t) => (
          <button key={t.key} type="button" aria-pressed={tab === t.key} onClick={() => setTab(t.key)} className={cn("h-9 flex-1 rounded-lg px-3 text-sm font-semibold transition-colors", tab === t.key ? "bg-card text-deep shadow-sm" : "text-muted-foreground hover:text-foreground")}>
            {t.label} ({t.count})
          </button>
        ))}
      </div>
      {tab === "visits" &&
        (record.consultations.length ? (
          <ol className="relative space-y-6 border-l-2 border-mint pl-6">
            {record.consultations.map((c) => {
              const prescription = prescriptionFor(c);
              return (
                <li key={c._id} className="relative">
                  <span aria-hidden className="absolute top-1.5 -left-[1.95rem] size-3 rounded-full border-2 border-card bg-primary" />
                  <p className="text-sm text-muted-foreground">
                    {formatDate(c.date)}, {c.doctorId.name}
                  </p>
                  <h3 className="text-lg font-semibold text-deep">{c.diagnosis}</h3>
                  {c.symptoms && <p>{c.symptoms}</p>}
                  <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-muted-foreground">
                    {VITALS.filter(([key]) => c.vitals?.[key]).map(([key, name, unit]) => (
                      <span key={key}>
                        {name} {c.vitals?.[key]}
                        {unit}
                      </span>
                    ))}
                  </p>
                  {c.notes && <p className="mt-2 rounded-lg bg-muted px-3 py-2 text-sm">Staff note: {c.notes}</p>}
                  {prescription && (
                    <Link href={`${prescriptionBase}/${prescription._id}`} className="mt-2 inline-flex items-center gap-2 font-semibold text-primary hover:underline">
                      <Pill className="size-4" aria-hidden /> Prescription, {prescription.medicines.length} {prescription.medicines.length === 1 ? "medicine" : "medicines"}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        ) : (
          <EmptyState title="No visits yet" text="The diagnosis of each visit is kept here." />
        ))}
      {tab === "lab" && <LabResults orders={record.labOrders} />}
      {tab === "files" && <ReportFiles files={record.documents} />}
    </>
  );
}

/** The Bangladesh day of a moment, as YYYY-MM-DD */
const momentKey = (iso: string) => new Date(Date.parse(iso) + 6 * 3600_000).toISOString().slice(0, 10);
