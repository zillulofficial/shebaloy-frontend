"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { appointmentService } from "@/src/apiservice/appointmentService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { DataTable, type Column } from "@/src/components/DataTable/DataTable";
import { TableToolbar } from "@/src/components/DataTable/TableToolbar";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { Person } from "@/src/components/shared/Avatar";
import { StatusBadge, statusText } from "@/src/components/shared/StatusBadge";
import { useListState } from "@/src/hooks/useListState";
import { formatDate, formatTime, today } from "@/src/lib/format";
import type { Appointment, AppointmentStatus } from "@/src/types/care.types";
import { AppointmentActions } from "./AppointmentActions";
import { BookAppointmentButton } from "./BookAppointment";

const STATUSES: AppointmentStatus[] = ["requested", "confirmed", "checked_in", "in_consultation", "completed", "cancelled", "no_show"];

export function AppointmentList() {
  const { can } = useAuth();
  const list = useListState({ status: "", from: today(), to: "" });
  const query = useQuery({ queryKey: ["appointments", list.params], queryFn: () => appointmentService.list(list.params), placeholderData: keepPreviousData });
  const columns: Column<Appointment>[] = [
    {
      header: "Patient",
      cell: (a) => (
        <Link href={`/dashboard/patients/${a.patientId._id}`} className="block hover:underline">
          <Person name={a.patientId.name} detail={`${a.patientId.patientNo} · ${a.patientId.phone}`} />
        </Link>
      ),
    },
    { header: "When", cell: (a) => <><span className="block font-medium">{formatDate(a.date)}</span><span className="text-muted-foreground tabular-nums">{formatTime(a.time)}{a.token ? `, queue ${a.token}` : ""}</span></> },
    ...(can("appointment.manage") ? [{ header: "Doctor", cell: (a: Appointment) => <><span className="block">{a.doctorId.name}</span><span className="text-muted-foreground">{a.departmentId.name}</span></> }] : []),
    { header: "Reason", cell: (a) => a.reason || "Not given" },
    { header: "Status", cell: (a) => <StatusBadge status={a.status} /> },
  ];
  return (
    <>
      <PageHeader title="Appointments" description="Starts from today. Change the first date to look back.">
        <BookAppointmentButton />
      </PageHeader>
      <Panel>
        <TableToolbar search={{ value: list.search, placeholder: "Search patient or appointment number", onChange: list.setSearch }} filters={[{ label: "All statuses", value: list.filters.status, options: STATUSES.map((s) => ({ value: s, label: statusText(s) })), onChange: (v) => list.setFilter("status", v) }]}>
          <Input type="date" aria-label="From date" value={list.filters.from} onChange={(e) => list.setFilter("from", e.target.value)} className="w-40" />
          <Input type="date" aria-label="To date" value={list.filters.to} min={list.filters.from} onChange={(e) => list.setFilter("to", e.target.value)} className="w-40" />
        </TableToolbar>
        <DataTable query={query} columns={columns} actions={(a) => <AppointmentActions appointment={a} />} onPage={list.setPage} empty={{ title: "No appointments here", text: "Try another date or status." }} />
      </Panel>
    </>
  );
}
