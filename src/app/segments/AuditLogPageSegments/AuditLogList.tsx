"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { staffService } from "@/src/apiservice/staffService";
import { DataTable, type Column } from "@/src/components/DataTable/DataTable";
import { TableToolbar } from "@/src/components/DataTable/TableToolbar";
import { Person } from "@/src/components/shared/Avatar";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { useListState } from "@/src/hooks/useListState";
import { formatMoment } from "@/src/lib/format";
import { roleName } from "@/src/lib/options";
import type { AuditLog } from "@/src/types/office.types";

const MODULES = [["auth", "Sign-ins"], ["record", "Medical records opened"], ["patient", "Patients"], ["appointment", "Appointments"], ["consultation", "Visits"], ["lab", "Laboratory"], ["document", "Medical reports"], ["billing", "Billing"], ["room", "Rooms"], ["doctor", "Doctors"], ["staff", "Staff"], ["schedule", "Schedules"], ["department", "Departments"], ["settings", "Settings"], ["role", "Roles"], ["message", "Website messages"]].map(([value, text]) => ({ value: value!, label: text! }));
const columns: Column<AuditLog>[] = [
  { header: "Who", cell: (l) => <Person name={l.actorName} detail={roleName(l.actorRole)} /> },
  { header: "What", cell: (l) => l.description },
  { header: "When", cell: (l) => formatMoment(l.createdAt) },
  { header: "Address", cell: (l) => <span className="text-muted-foreground tabular-nums">{l.ip ?? "Unknown"}</span> },
];

export function AuditLogList() {
  const list = useListState({ module: "" }, 20);
  const query = useQuery({ queryKey: ["audit", list.params], queryFn: () => staffService.auditLogs(list.params), placeholderData: keepPreviousData });
  return (
    <>
      <PageHeader title="Audit log" description="Every change, and every time someone on staff opens a medical record. Nobody can edit this list here." />
      <Panel>
        <TableToolbar search={{ value: list.search, placeholder: "Search a person or an action", onChange: list.setSearch }} filters={[{ label: "Everything", value: list.filters.module, options: MODULES, onChange: (v) => list.setFilter("module", v) }]} />
        <DataTable query={query} columns={columns} onPage={list.setPage} empty={{ title: "Nothing recorded here" }} />
      </Panel>
    </>
  );
}
