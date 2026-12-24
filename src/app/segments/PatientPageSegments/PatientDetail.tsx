"use client";

import { useQuery } from "@tanstack/react-query";
import { Archive, ArchiveRestore, KeyRound, Pencil, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { appointmentService } from "@/src/apiservice/appointmentService";
import { billingService } from "@/src/apiservice/billingService";
import { patientService } from "@/src/apiservice/patientService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { BookAppointmentButton } from "@/src/app/segments/AppointmentPageSegments/BookAppointment";
import { RowMenu } from "@/src/components/DataTable/RowMenu";
import { FormDialog } from "@/src/components/forms/FormDialog";
import { AccessDialog } from "@/src/components/shared/AccessDialog";
import { Avatar } from "@/src/components/shared/Avatar";
import { ConfirmDialog } from "@/src/components/shared/ConfirmDialog";
import { Details } from "@/src/components/shared/Details";
import { Panel } from "@/src/components/shared/Panel";
import { QueryView } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { useAction } from "@/src/hooks/useAction";
import { age, formatDate, formatTime, label, momentDate, money } from "@/src/lib/format";
import type { Access } from "@/src/types/common.types";
import type { Patient } from "@/src/types/people.types";
import { MedicalRecordView } from "./MedicalRecordView";
import { patientFields } from "./patientFields";
import { UploadReport } from "./UploadReport";

function PatientHeader({ patient }: { patient: Patient }) {
  const { can } = useAuth();
  const [dialog, setDialog] = useState<"edit" | "archive" | "login" | null>(null);
  const [access, setAccess] = useState<Access | null>(null);
  const close = () => setDialog(null);
  const update = useAction((input: object) => patientService.update(patient._id, input), close);
  const archive = useAction(() => patientService.archive(patient._id), close);
  const restore = useAction(() => patientService.restore(patient._id));
  const login = useAction(() => patientService.giveLogin(patient._id), (data) => {
    close();
    setAccess(data);
  });
  return (
    <header className="mb-6">
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={patient.name} className="size-16 text-xl" />
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-deep">{patient.name}</h1>
          <p className="text-muted-foreground">
            {patient.patientNo}. {age(patient.dateOfBirth)}, {patient.gender}
            {patient.isArchived && ". Archived"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!patient.isArchived && <BookAppointmentButton patient={patient} />}
          {can("patient.update") && (
            <Button variant="outline" onClick={() => setDialog("edit")}>
              <Pencil /> Edit
            </Button>
          )}
          <RowMenu
            label="More for this patient"
            actions={[
              can("patient.update") && !patient.isArchived && { label: patient.userId ? "New temporary password" : "Open portal login", icon: KeyRound, onSelect: () => setDialog("login") },
              can("patient.delete") && !patient.isArchived && { label: "Archive patient", icon: Archive, onSelect: () => setDialog("archive"), destructive: true },
              can("patient.delete") && patient.isArchived && { label: "Restore patient", icon: ArchiveRestore, onSelect: () => restore.mutate(undefined) },
            ]}
          />
        </div>
      </div>
      {patient.allergies && (
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-bad-soft px-4 py-3 font-semibold text-destructive">
          <TriangleAlert className="size-5 shrink-0" aria-hidden /> Allergies: {patient.allergies}
        </p>
      )}
      {dialog === "edit" && <FormDialog open onClose={close} title="Edit patient" fields={patientFields} initial={patient} submitLabel="Save changes" pending={update.isPending} error={update.error} onSubmit={update.mutate} />}
      <ConfirmDialog open={dialog === "archive"} onClose={close} title="Archive this patient?" text="The patient leaves the list and can't sign in. The medical record is kept, and you can restore it later." action="Archive patient" destructive pending={archive.isPending} onConfirm={() => archive.mutate(undefined)} />
      <ConfirmDialog open={dialog === "login"} onClose={close} title={patient.userId ? "Give a new temporary password?" : "Open a portal login?"} text={patient.userId ? "The old password stops working and the patient is signed out everywhere. Check who you are talking to first." : `The patient signs in with ${patient.phone}.`} action="Continue" pending={login.isPending} onConfirm={() => login.mutate(undefined)} />
      <AccessDialog access={access} onClose={() => setAccess(null)} />
    </header>
  );
}

function RecordSection({ patientId }: { patientId: string }) {
  const { can } = useAuth();
  const query = useQuery({ queryKey: ["patients", patientId, "record"], queryFn: () => patientService.record(patientId) });
  return (
    <Panel title="Medical history" action={can("document.upload") && <UploadReport patientId={patientId} />}>
      <QueryView query={query}>{(record) => <MedicalRecordView record={record} prescriptionBase="/dashboard/prescriptions" />}</QueryView>
    </Panel>
  );
}

function BillSection({ patientId }: { patientId: string }) {
  const query = useQuery({ queryKey: ["billing", { patientId }], queryFn: () => billingService.list({ patientId, limit: 8 }) });
  return (
    <Panel title="Bills">
      <QueryView query={query} rows={2}>
        {({ items }) =>
          items.length ? (
            <ul className="divide-y">
              {items.map((i) => (
                <li key={i._id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <Link href={`/dashboard/billing/${i._id}`} className="hover:underline">
                    <span className="block font-semibold">{money(i.total)}</span>
                    <span className="text-sm text-muted-foreground">{i.invoiceNo}, {momentDate(i.createdAt)}</span>
                  </Link>
                  <StatusBadge status={i.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">No bills yet.</p>
          )
        }
      </QueryView>
    </Panel>
  );
}

function AppointmentSection({ patientId }: { patientId: string }) {
  const query = useQuery({ queryKey: ["appointments", { patientId }], queryFn: () => appointmentService.list({ patientId, limit: 8 }) });
  return (
    <Panel title="Appointments">
      <QueryView query={query} rows={2}>
        {({ items }) =>
          items.length ? (
            <ul className="divide-y">
              {items.map((a) => (
                <li key={a._id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <span>
                    <span className="block font-semibold">{formatDate(a.date)}, {formatTime(a.time)}</span>
                    <span className="text-sm text-muted-foreground">{a.doctorId.name}</span>
                  </span>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">No appointments yet.</p>
          )
        }
      </QueryView>
    </Panel>
  );
}

export function PatientDetail({ id }: { id: string }) {
  const { can } = useAuth();
  const query = useQuery({ queryKey: ["patients", id], queryFn: () => patientService.get(id) });
  return (
    <QueryView query={query}>
      {(p) => (
        <>
          <PatientHeader patient={p} />
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-3">
            <div className="min-w-0 space-y-6 xl:col-span-2">
              {can("record.view") && <RecordSection patientId={id} />}
              {!can("record.view") && <AppointmentSection patientId={id} />}
            </div>
            <div className="min-w-0 space-y-6">
              <Panel title="Details">
                <Details items={[["Mobile", p.phone], ["Email", p.email], ["Date of birth", formatDate(p.dateOfBirth)], ["Blood group", p.bloodGroup], ["Address", p.address], ["Long-term conditions", p.conditions], ["Emergency contact", p.emergencyName || p.emergencyPhone ? `${p.emergencyName ?? ""} ${p.emergencyPhone ?? ""}` : ""], ["Portal login", label(p.userId ? "yes" : "not opened")]]} />
              </Panel>
              {can("record.view") && <AppointmentSection patientId={id} />}
              {can("billing.view") && <BillSection patientId={id} />}
            </div>
          </div>
        </>
      )}
    </QueryView>
  );
}
