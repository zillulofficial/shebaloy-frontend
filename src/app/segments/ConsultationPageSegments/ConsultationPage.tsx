"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, Printer, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { careService } from "@/src/apiservice/careService";
import { patientService } from "@/src/apiservice/patientService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { AppointmentActions } from "@/src/app/segments/AppointmentPageSegments/AppointmentActions";
import { LabResults } from "@/src/app/segments/LabPageSegments/LabResults";
import { MedicalRecordView } from "@/src/app/segments/PatientPageSegments/MedicalRecordView";
import { UploadReport } from "@/src/app/segments/PatientPageSegments/UploadReport";
import { ConfirmDialog } from "@/src/components/shared/ConfirmDialog";
import { Details } from "@/src/components/shared/Details";
import { Panel } from "@/src/components/shared/Panel";
import { QueryView } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { useAction } from "@/src/hooks/useAction";
import { age, formatDate, formatTime, today } from "@/src/lib/format";
import type { ConsultationInput, Visit, Vitals } from "@/src/types/care.types";
import { DiagnosisCodes } from "./DiagnosisCodes";
import { LabRequest } from "./LabRequest";
import { MedicineRows } from "./MedicineRows";

const VITALS: [keyof Vitals, string, string][] = [["bloodPressure", "Blood pressure", "120/80"], ["pulse", "Pulse (/min)", "72"], ["temperature", "Temperature (°F)", "98.4"], ["weight", "Weight (kg)", "64"], ["oxygen", "Oxygen (%)", "98"]];

function VisitForm({ visit }: { visit: Visit }) {
  const router = useRouter();
  const { appointment, consultation, prescription } = visit;
  const [form, setForm] = useState({
    vitals: consultation?.vitals ?? {},
    symptoms: consultation?.symptoms ?? appointment.reason ?? "",
    diagnosis: consultation?.diagnosis ?? "",
    codes: consultation?.codes ?? [],
    notes: consultation?.notes ?? "",
    medicines: prescription?.medicines ?? [],
    advice: prescription?.advice ?? "",
    followUpDate: consultation?.followUpDate ?? "",
  });
  const [finishing, setFinishing] = useState(false);
  const set = (part: Partial<typeof form>) => setForm((f) => ({ ...f, ...part }));
  const save = useAction((input: ConsultationInput) => careService.saveVisit(appointment._id, input), (_, input) => {
    setFinishing(false);
    if (input.complete) router.push("/dashboard");
  });
  const submit = (complete: boolean) => save.mutate({ ...form, medicines: form.medicines.filter((m) => m.name.trim()), complete });
  const missing = !form.diagnosis.trim();
  const area = (key: "symptoms" | "diagnosis" | "notes" | "advice", label: string, max: number, hint?: string) => (
    <label className="grid gap-1.5 text-sm font-medium">
      <span>
        {label} {hint && <span className="font-normal text-muted-foreground">({hint})</span>}
      </span>
      <Textarea maxLength={max} value={form[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </label>
  );

  return (
    <div className="space-y-6">
      <Panel title="Examination">
        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-5">
          {VITALS.map(([key, label, placeholder]) => (
            <label key={key} className="grid gap-1.5 text-sm font-medium">
              {label}
              <Input maxLength={20} placeholder={placeholder} value={form.vitals[key] ?? ""} onChange={(e) => set({ vitals: { ...form.vitals, [key]: e.target.value } })} />
            </label>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {area("symptoms", "Symptoms", 1000)}
          {area("diagnosis", "Diagnosis", 500, "needed to save")}
        </div>
        <div className="mt-4">
          <DiagnosisCodes codes={form.codes} onChange={(codes) => set({ codes })} />
        </div>
        <div className="mt-4">{area("notes", "Private note", 2000, "staff only, the patient never sees it")}</div>
      </Panel>
      <Panel title="Prescription">
        <MedicineRows medicines={form.medicines} onChange={(medicines) => set({ medicines })} />
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-[1fr_14rem]">
          {area("advice", "Advice for the patient", 1000)}
          <label className="grid content-start gap-1.5 text-sm font-medium">
            Come back on
            <Input type="date" min={today()} value={form.followUpDate} onChange={(e) => set({ followUpDate: e.target.value })} />
          </label>
        </div>
      </Panel>
      <Panel title="Laboratory tests">
        <LabRequest appointmentId={appointment._id} />
        {visit.labOrders.length > 0 && <div className="mt-5"><LabResults orders={visit.labOrders} /></div>}
      </Panel>
      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t bg-background/95 px-4 py-4 sm:-mx-0 sm:px-0">
        {missing && <p className="mr-auto text-sm text-muted-foreground">Write a diagnosis to save this visit.</p>}
        <Button variant="outline" disabled={missing || save.isPending} onClick={() => submit(false)}>
          Save and continue
        </Button>
        <Button disabled={missing || save.isPending} onClick={() => setFinishing(true)}>
          <Check /> Finish visit
        </Button>
      </div>
      <ConfirmDialog open={finishing} onClose={() => setFinishing(false)} title="Finish this visit?" text="The patient gets the diagnosis and the prescription, and the desk can bill the visit. A finished visit can't be edited." action="Finish visit" pending={save.isPending} onConfirm={() => submit(true)} />
    </div>
  );
}

/** A finished (or not yet started) visit, read only. */
function VisitSummary({ visit: { consultation: c, prescription, labOrders } }: { visit: Visit }) {
  if (!c) return <Panel><p className="text-muted-foreground">Nothing is written for this visit yet. It opens when the doctor starts the consultation.</p></Panel>;
  return (
    <div className="space-y-6">
      <Panel title={c.diagnosis} description="Diagnosis">
        <Details items={[["ICD-10", c.codes?.map((x) => `${x.code} ${x.title}`).join("; ")], ["Symptoms", c.symptoms], ...VITALS.map(([key, label]): [string, React.ReactNode] => [label, c.vitals?.[key]]), ["Staff note", c.notes], ["Come back on", c.followUpDate && formatDate(c.followUpDate)]]} />
      </Panel>
      {prescription && (
        <Panel
          title="Prescription"
          action={
            <Link href={`/dashboard/prescriptions/${prescription._id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
              <Printer /> Open to print
            </Link>
          }
        >
          <ul className="divide-y">
            {prescription.medicines.map((m, i) => (
              <li key={i} className="py-2.5 first:pt-0">
                <span className="font-semibold">{m.name}</span>
                <span className="block text-muted-foreground">{[m.dose, m.frequency, m.duration, m.instructions].filter(Boolean).join(", ")}</span>
              </li>
            ))}
          </ul>
          {prescription.advice && <p className="mt-3">{prescription.advice}</p>}
        </Panel>
      )}
      {labOrders.length > 0 && <Panel title="Laboratory tests"><LabResults orders={labOrders} /></Panel>}
    </div>
  );
}

export function ConsultationPage({ id }: { id: string }) {
  const { can } = useAuth();
  const query = useQuery({ queryKey: ["visit", id], queryFn: () => careService.visit(id) });
  const patientId = query.data?.appointment.patientId._id;
  const patient = useQuery({ queryKey: ["patients", patientId], queryFn: () => patientService.get(patientId!), enabled: Boolean(patientId) });
  const record = useQuery({ queryKey: ["patients", patientId, "record"], queryFn: () => patientService.record(patientId!), enabled: Boolean(patientId), staleTime: 300_000 });
  return (
    <QueryView query={query}>
      {(visit) => {
        const a = visit.appointment;
        return (
          <>
            <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-3xl leading-tight font-bold tracking-tight text-deep">{a.patientId.name}</h1>
                <p className="text-muted-foreground">
                  {age(a.patientId.dateOfBirth)}, {a.patientId.gender}. {formatDate(a.date)} at {formatTime(a.time)} with {a.doctorId.name}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={a.status} />
                {!["in_consultation", "completed"].includes(a.status) && <AppointmentActions appointment={a} />}
              </div>
            </header>
            {(patient.data?.allergies || patient.data?.conditions) && (
              <p className="mb-6 flex items-center gap-2 rounded-xl bg-bad-soft px-4 py-3 font-semibold text-destructive">
                <TriangleAlert className="size-5 shrink-0" aria-hidden />
                {[patient.data.allergies && `Allergies: ${patient.data.allergies}`, patient.data.conditions && `Long-term: ${patient.data.conditions}`].filter(Boolean).join(". ")}
              </p>
            )}
            <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
              <div className="min-w-0">{a.status === "in_consultation" && can("consultation.write") ? <VisitForm visit={visit} /> : <VisitSummary visit={visit} />}</div>
              <Panel title="Medical history" action={can("document.upload") && <UploadReport patientId={a.patientId._id} />}>
                <QueryView query={record} rows={3}>{(data) => <MedicalRecordView record={data} prescriptionBase="/dashboard/prescriptions" />}</QueryView>
              </Panel>
            </div>
          </>
        );
      }}
    </QueryView>
  );
}
