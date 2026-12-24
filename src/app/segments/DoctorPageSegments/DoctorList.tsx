"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Camera, KeyRound, Pencil, RotateCcw, UserMinus, UserPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { departmentService } from "@/src/apiservice/departmentService";
import { doctorService } from "@/src/apiservice/doctorService";
import { DataTable, type Column } from "@/src/components/DataTable/DataTable";
import { RowMenu } from "@/src/components/DataTable/RowMenu";
import { TableToolbar } from "@/src/components/DataTable/TableToolbar";
import type { FieldConfig } from "@/src/components/forms/Field";
import { FormDialog } from "@/src/components/forms/FormDialog";
import { AccessDialog } from "@/src/components/shared/AccessDialog";
import { Person } from "@/src/components/shared/Avatar";
import { ConfirmDialog } from "@/src/components/shared/ConfirmDialog";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { useAction } from "@/src/hooks/useAction";
import { useListState } from "@/src/hooks/useListState";
import { money } from "@/src/lib/format";
import { ACTIVE } from "@/src/lib/options";
import { doctorPhoto } from "@/src/lib/photo";
import { workingDays } from "@/src/lib/schedule";
import type { Access } from "@/src/types/common.types";
import type { Doctor } from "@/src/types/people.types";
import { PhotoField } from "./PhotoField";

const columns: Column<Doctor>[] = [
  { header: "Doctor", cell: (d) => <Person name={d.name} photo={d.isActive ? doctorPhoto(d) : undefined} detail={d.specialization} /> },
  { header: "Department", cell: (d) => d.departmentId?.name ?? "None" },
  { header: "Mobile", cell: (d) => <span className="tabular-nums">{d.phone}</span> },
  { header: "Works on", cell: (d) => workingDays(d.weeklySchedule) },
  { header: "Fee", cell: (d) => money(d.consultationFee) },
  { header: "Status", cell: (d) => <StatusBadge status={d.isActive ? "active" : "inactive"} /> },
];
type Open = { kind: "form"; doctor?: Doctor } | { kind: "remove" | "login" | "photo"; doctor: Doctor };

export function DoctorList({ search }: { search?: string }) {
  const [open, setOpen] = useState<Open | null>(null);
  const [access, setAccess] = useState<Access | null>(null);
  const list = useListState({ departmentId: "", active: "true" }, 10, search);
  const query = useQuery({ queryKey: ["doctors", list.params], queryFn: () => doctorService.list(list.params), placeholderData: keepPreviousData });
  const { data: departments = [] } = useQuery({ queryKey: ["departments"], queryFn: departmentService.list });
  const close = () => setOpen(null);
  const showAccess = (data: Access) => {
    close();
    setAccess(data);
  };
  const create = useAction(doctorService.create, showAccess);
  const update = useAction(({ id, input }: { id: string; input: object }) => doctorService.update(id, input), close);
  const remove = useAction(doctorService.deactivate, close);
  const restore = useAction(doctorService.restore);
  const login = useAction(doctorService.giveLogin, showAccess);
  // From the list, so a new photo shows at once
  const doctor = query.data?.items.find((d) => d._id === open?.doctor?._id) ?? open?.doctor;

  const fields: FieldConfig[] = [
    { name: "name", label: "Full name", required: true, placeholder: "Dr. Farhana Kabir" },
    { name: "phone", label: "Mobile number", type: "tel", required: true, hint: "Used to sign in." },
    { name: "email", label: "Email", type: "email" },
    { name: "departmentId", label: "Department", type: "select", required: true, options: departments.filter((d) => d.isActive).map((d) => ({ value: d._id, label: d.name })) },
    { name: "specialization", label: "Specialization", required: true },
    { name: "bmdcNo", label: "BMDC registration", required: true, hint: "Printed on prescriptions." },
    { name: "qualifications", label: "Qualifications", required: true, wide: true, placeholder: "MBBS, FCPS (Medicine)" },
    { name: "consultationFee", label: "Consultation fee (৳)", type: "money", required: true },
    { name: "experienceYears", label: "Years of experience", type: "number", min: 0, max: 70, required: true },
    { name: "chamber", label: "Room", placeholder: "Room 201" },
    { name: "bio", label: "About, for the public page", type: "textarea" },
  ];

  return (
    <>
      <PageHeader title="Doctors">
        <Button onClick={() => setOpen({ kind: "form" })}>
          <UserPlus /> Add doctor
        </Button>
      </PageHeader>
      <Panel>
        <TableToolbar
          search={{ value: list.search, placeholder: "Search name or specialization", onChange: list.setSearch }}
          filters={[
            { label: "All departments", value: list.filters.departmentId, options: departments.map((d) => ({ value: d._id, label: d.name })), onChange: (v) => list.setFilter("departmentId", v) },
            { label: "Active and removed", value: list.filters.active, options: ACTIVE, onChange: (v) => list.setFilter("active", v) },
          ]}
        />
        <DataTable
          query={query}
          columns={columns}
          onPage={list.setPage}
          empty={{ title: "No doctors found", text: "Add the first doctor, then set the weekly schedule." }}
          actions={(d) => (
            <RowMenu
              label={`More for ${d.name}`}
              actions={[
                { label: "Edit", icon: Pencil, onSelect: () => setOpen({ kind: "form", doctor: d }) },
                d.isActive && { label: "Photo", icon: Camera, onSelect: () => setOpen({ kind: "photo", doctor: d }) },
                d.isActive && { label: "New temporary password", icon: KeyRound, onSelect: () => setOpen({ kind: "login", doctor: d }) },
                d.isActive && { label: "Remove doctor", icon: UserMinus, onSelect: () => setOpen({ kind: "remove", doctor: d }), destructive: true },
                !d.isActive && { label: "Restore doctor", icon: RotateCcw, onSelect: () => restore.mutate(d._id) },
              ]}
            />
          )}
        />
      </Panel>
      {open?.kind === "form" && <FormDialog open onClose={close} title={doctor ? "Edit doctor" : "Add doctor"} description={doctor ? undefined : "The doctor gets a login with a temporary password."} fields={fields} initial={doctor ?? { experienceYears: 0 }} submitLabel={doctor ? "Save changes" : "Add doctor"} pending={create.isPending || update.isPending} error={doctor ? update.error : create.error} onSubmit={(input) => (doctor ? update.mutate({ id: doctor._id, input }) : create.mutate(input))} />}
      <Dialog open={open?.kind === "photo"} onOpenChange={(next) => !next && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Photo of {doctor?.name}</DialogTitle>
            <DialogDescription>Shown on the website and when patients book.</DialogDescription>
          </DialogHeader>
          {doctor && <PhotoField doctor={doctor} />}
        </DialogContent>
      </Dialog>
      <ConfirmDialog open={open?.kind === "remove"} onClose={close} title={`Remove ${doctor?.name}?`} text="The doctor can't sign in or be booked any more. Past visits and prescriptions are kept, and you can restore the doctor later." action="Remove doctor" destructive pending={remove.isPending} onConfirm={() => doctor && remove.mutate(doctor._id)} />
      <ConfirmDialog open={open?.kind === "login"} onClose={close} title="Give a new temporary password?" text={`${doctor?.name} is signed out everywhere and must choose a new password.`} action="Continue" pending={login.isPending} onConfirm={() => doctor && login.mutate(doctor._id)} />
      <AccessDialog access={access} onClose={() => setAccess(null)} />
    </>
  );
}
