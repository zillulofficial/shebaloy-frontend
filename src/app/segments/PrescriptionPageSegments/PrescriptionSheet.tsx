"use client";

import { useQuery } from "@tanstack/react-query";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { careService } from "@/src/apiservice/careService";
import { PdfButton } from "@/src/components/shared/PdfButton";
import { Logo } from "@/src/components/shared/Logo";
import { QueryView } from "@/src/components/shared/States";
import { age, formatDate, momentDate } from "@/src/lib/format";

/** A prescription laid out like the paper one, ready to print. */
export function PrescriptionSheet({ id }: { id: string }) {
  const query = useQuery({ queryKey: ["prescriptions", id], queryFn: () => careService.prescription(id) });
  return (
    <QueryView query={query}>
      {(p) => (
        <div className="mx-auto max-w-3xl">
          <div className="no-print mb-4 flex flex-wrap justify-end gap-2">
            <Button variant="outline" onClick={() => window.print()}>
              <Printer /> Print
            </Button>
            <PdfButton name={p.prescriptionNo} make={async (hospital) => (await import("@/src/lib/pdf/prescription")).prescriptionPdf(p, hospital)} />
          </div>
          <article className="print-sheet rounded-2xl border bg-card shadow-card p-6 sm:p-10">
            <header className="flex flex-wrap items-start justify-between gap-6 border-b-2 border-primary pb-5">
              <div>
                <h1 className="text-2xl font-bold text-foreground">{p.doctorId.name}</h1>
                <p>{p.doctorId.qualifications}</p>
                <p className="text-muted-foreground">{p.doctorId.specialization}. BMDC {p.doctorId.bmdcNo}</p>
              </div>
              <Logo />
            </header>
            <dl className="flex flex-wrap gap-x-8 gap-y-2 border-b py-4">
              {[["Patient", p.patientId.name], ["Age", age(p.patientId.dateOfBirth)], ["Gender", p.patientId.gender], ["Patient no.", p.patientId.patientNo], ["Date", momentDate(p.createdAt)], ["Prescription", p.prescriptionNo]].map(([term, value]) => (
                <div key={term}>
                  <dt className="text-sm text-muted-foreground">{term}</dt>
                  <dd className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            {p.diagnosis && (
              <p className="pt-5">
                <span className="text-muted-foreground">Diagnosis: </span>
                <span className="font-semibold">{p.diagnosis}</span>
              </p>
            )}
            <p aria-hidden className="mt-6 font-display text-4xl font-bold text-primary">℞</p>
            <ol className="mt-3 space-y-5">
              {p.medicines.map((m, i) => (
                <li key={i} className="flex gap-4">
                  <span className="w-5 shrink-0 text-right font-semibold text-muted-foreground tabular-nums">{i + 1}.</span>
                  <div>
                    <p className="text-lg leading-snug font-semibold">{m.name}</p>
                    <p>{[m.dose, m.frequency, m.instructions].filter(Boolean).join(", ")}</p>
                    {m.duration && <p className="text-muted-foreground">For {m.duration}</p>}
                  </div>
                </li>
              ))}
            </ol>
            {p.advice && (
              <section className="mt-8">
                <h2 className="font-semibold text-foreground">Advice</h2>
                <p>{p.advice}</p>
              </section>
            )}
            {p.followUpDate && <p className="mt-4 font-semibold">Come back on {formatDate(p.followUpDate)}.</p>}
            <p className="mt-16 ml-auto w-56 border-t pt-2 text-center text-sm">Signature, {p.doctorId.name}</p>
          </article>
        </div>
      )}
    </QueryView>
  );
}
