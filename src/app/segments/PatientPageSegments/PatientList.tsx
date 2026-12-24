"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { patientService } from "@/src/apiservice/patientService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { DataTable, type Column } from "@/src/components/DataTable/DataTable";
import { TableToolbar } from "@/src/components/DataTable/TableToolbar";
import { FormDialog } from "@/src/components/forms/FormDialog";
import { AccessDialog } from "@/src/components/shared/AccessDialog";
import { Person } from "@/src/components/shared/Avatar";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { useAction } from "@/src/hooks/useAction";
import { useListState } from "@/src/hooks/useListState";
import { age, label, momentDate } from "@/src/lib/format";
import type { Access } from "@/src/types/common.types";
import type { Patient } from "@/src/types/people.types";
import { newPatientFields } from "./patientFields";

const columns: Column<Patient>[] = [
  { header: "Patient", cell: (p) => <Person name={p.name} detail={p.patientNo} /> },
  { header: "Mobile", cell: (p) => <span className="tabular-nums">{p.phone}</span> },
  { header: "Age and gender", cell: (p) => `${age(p.dateOfBirth)}, ${label(p.gender).toLowerCase()}` },
  { header: "Blood group", cell: (p) => p.bloodGroup ?? "Unknown" },
  { header: "Registered", cell: (p) => momentDate(p.createdAt) },
];

export function PatientList() {
  const { can, user } = useAuth();
  const [adding, setAdding] = useState(false);
  const [access, setAccess] = useState<Access | null>(null);
  const list = useListState({ archived: "" });
  const query = useQuery({ queryKey: ["patients", list.params], queryFn: () => patientService.list(list.params), placeholderData: keepPreviousData });
  const create = useAction(patientService.create, (result) => {
    setAdding(false);
    setAccess(result);
  });
  return (
    <>
      <PageHeader title="Patients" description={user?.role === "doctor" ? "Everyone who has had an appointment with you." : undefined}>
        {can("patient.create") && (
          <Button onClick={() => setAdding(true)}>
            <UserPlus /> Register patient
          </Button>
        )}
      </PageHeader>
      <Panel>
        <TableToolbar search={{ value: list.search, placeholder: "Search name, mobile or patient number", onChange: list.setSearch }} filters={can("patient.delete") ? [{ label: "Current patients", value: list.filters.archived, options: [{ value: "true", label: "Archived" }], onChange: (v) => list.setFilter("archived", v) }] : []} />
        <DataTable
          query={query}
          columns={columns}
          onPage={list.setPage}
          empty={{ title: "No patients found", text: "Check the spelling, or register a new patient." }}
          actions={(p) => (
            <Link href={`/dashboard/patients/${p._id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
              Open
            </Link>
          )}
        />
      </Panel>
      {adding && <FormDialog open onClose={() => setAdding(false)} title="Register patient" fields={newPatientFields} submitLabel="Register" pending={create.isPending} error={create.error} onSubmit={create.mutate} />}
      <AccessDialog access={access} onClose={() => setAccess(null)} />
    </>
  );
}
