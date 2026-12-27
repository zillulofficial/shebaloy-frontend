import { ChevronDown, FileText, FlaskConical, Pill, Stethoscope, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { careService } from "@/src/apiservice/careService";
import { LabResults } from "@/src/app/segments/LabPageSegments/LabResults";
import { EmptyState } from "@/src/components/shared/States";
import { fileSize, formatDate, momentDate } from "@/src/lib/format";
import type { Consultation, MedicalRecord, Prescription } from "@/src/types/care.types";

const VITALS = [["bloodPressure", "Blood pressure", ""], ["pulse", "Pulse", "/min"], ["temperature", "Temperature", "°F"], ["weight", "Weight", "kg"], ["oxygen", "Oxygen", "%"]] as const;

function VisitDetails({ visit, prescription }: { visit: Consultation; prescription?: Prescription }) {
  const vitals = VITALS.filter(([key]) => visit.vitals?.[key]);
  return (
    <div className="space-y-4">
      {visit.symptoms && <p>{visit.symptoms}</p>}
      {Boolean(visit.codes?.length) && <p className="text-muted-foreground">ICD-10: {visit.codes!.map((c) => c.code).join(", ")}</p>}
      {vitals.length > 0 && (
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          {vitals.map(([key, name, unit]) => (
            <div key={key}>
              <dt className="text-sm text-muted-foreground">{name}</dt>
              <dd className="font-semibold tabular-nums">{visit.vitals?.[key]}{unit}</dd>
            </div>
          ))}
        </dl>
      )}
      {visit.followUpDate && <p>Come again on {formatDate(visit.followUpDate)}</p>}
      {prescription && (
        <Link href={`/patient-portal/prescriptions/${prescription._id}`} className={buttonVariants({ variant: "outline", round: true })}>
          <Pill aria-hidden /> Prescription, {prescription.medicines.length} {prescription.medicines.length === 1 ? "medicine" : "medicines"}
        </Link>
      )}
    </div>
  );
}

type Step = { id: string; day: string; icon: LucideIcon; color: string; title: string; about: string; body: React.ReactNode };

function stepsOf({ consultations, prescriptions, labOrders, documents }: MedicalRecord): Step[] {
  const dayOf = (iso: string) => new Date(Date.parse(iso) + 6 * 3600_000).toISOString().slice(0, 10);
  return [
    ...consultations.map((c) => ({ id: c._id, day: c.date.slice(0, 10), icon: Stethoscope, color: "bg-primary text-white", title: c.diagnosis, about: `${formatDate(c.date)}, visit to ${c.doctorId.name}`, body: <VisitDetails visit={c} prescription={prescriptions.find((p) => p.appointmentId === c.appointmentId)} /> })),
    ...labOrders.map((o) => ({ id: o._id, day: dayOf(o.createdAt), icon: FlaskConical, color: "bg-sky text-ink", title: o.tests.map((t) => t.name).join(", "), about: `${momentDate(o.createdAt)}, laboratory`, body: <LabResults orders={[o]} /> })),
    ...documents.map((f) => ({
      id: f._id,
      day: dayOf(f.createdAt),
      icon: FileText,
      color: "bg-peach text-ink",
      title: f.title,
      about: `${momentDate(f.createdAt)}, report added by ${f.uploadedBy}`,
      body: (
        <a href={careService.reportUrl(f._id)} target="_blank" rel="noopener" className={buttonVariants({ variant: "outline", round: true })}>
          Open the file ({fileSize(f.size)})
        </a>
      ),
    })),
  ].sort((a, b) => b.day.localeCompare(a.day));
}

/** Visits, lab tests and reports on one line, newest first. Everything opens in place and at once: medical facts never move. */
export function LineOfCare({ record }: { record: MedicalRecord }) {
  const steps = stepsOf(record);
  if (!steps.length) return <EmptyState title="Nothing here yet" text="Your visits, lab tests and reports are kept here, one after the other." />;
  return (
    <ol className="relative max-w-4xl before:absolute before:top-6 before:bottom-6 before:left-[1.4375rem] before:w-0.5 before:bg-mint">
      {steps.map(({ id, icon: Icon, color, title, about, body }, i) => (
        <li key={id} className="relative pb-4 pl-16">
          <span aria-hidden className={`absolute top-4 left-0 grid size-12 place-items-center rounded-full ring-4 ring-background ${color}`}>
            <Icon className="size-5" />
          </span>
          <details open={i === 0} className="group rounded-3xl bg-card shadow-card">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-3xl p-5 [&::-webkit-details-marker]:hidden">
              <span className="min-w-0">
                <span className="block text-muted-foreground">{about}</span>
                <span className="block font-display text-xl font-bold text-ink">{title}</span>
              </span>
              <ChevronDown className="size-5 shrink-0 text-primary group-open:rotate-180" aria-hidden />
            </summary>
            <div className="px-5 pb-5">{body}</div>
          </details>
        </li>
      ))}
    </ol>
  );
}
