"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { KeyRound, Pencil, RotateCcw, UserMinus, UserPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { departmentService } from "@/src/apiservice/departmentService";
import { staffService } from "@/src/apiservice/staffService";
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
import { label } from "@/src/lib/format";
import { ACTIVE, LOGIN_ROLES, SHIFTS } from "@/src/lib/options";
import type { Access } from "@/src/types/common.types";
import type { Staff } from "@/src/types/people.types";

const columns: Column<Staff>[] = [
  { header: "Name", cell: (s) => <Person name={s.name} detail={s.designation} /> },
  { header: "Mobile", cell: (s) => <span className="tabular-nums">{s.phone}</span> },
  { header: "Department", cell: (s) => s.departmentId?.name ?? "General" },
  { header: "Shift", cell: (s) => label(s.shift) },
  { header: "System access", cell: (s) => LOGIN_ROLES.find((r) => r.value === s.loginRole)?.label ?? "No login" },
  { header: "Status", cell: (s) => <StatusBadge status={s.isActive ? "active" : "inactive"} /> },
];
type Open = { kind: "form"; staff?: Staff } | { kind: "remove" | "login"; staff: Staff };

export function StaffList() {
  const [open, setOpen] = useState<Open | null>(null);
  const [access, setAccess] = useState<Access | null>(null);
  const list = useListState({ active: "true" });
  const query = useQuery({ queryKey: ["staff", list.params], queryFn: () => staffService.list(list.params), placeholderData: keepPreviousData });
  const { data: departments = [] } = useQuery({ queryKey: ["departments"], queryFn: departmentService.list });
  const close = () => setOpen(null);
  const showAccess = (data: Access) => {
    close();
    setAccess(data);
  };
  const create = useAction(staffService.create, showAccess);
  const update = useAction(({ id, input }: { id: string; input: object }) => staffService.update(id, input), showAccess);
  const remove = useAction(staffService.deactivate, close);
  const restore = useAction(staffService.restore);
  const login = useAction(staffService.giveLogin, showAccess);
  const staff = open?.staff;

  const fields: FieldConfig[] = [
    { name: "name", label: "Full name", required: true },
    { name: "phone", label: "Mobile number", type: "tel", required: true },
    { name: "designation", label: "Job title", required: true, placeholder: "Senior nurse" },
    { name: "departmentId", label: "Department", type: "select", options: departments.filter((d) => d.isActive).map((d) => ({ value: d._id, label: d.name })) },
    { name: "shift", label: "Shift", type: "select", options: SHIFTS, required: true },
    { name: "joinedOn", label: "Joined on", type: "date" },
    { name: "email", label: "Email", type: "email" },
    { name: "loginRole", label: "System access", type: "select", options: LOGIN_ROLES, hint: "Leave empty for people who don't use the system." },
  ];

  return (
    <>
      <PageHeader title="Staff" description="Nurses, reception, laboratory and everyone else. Doctors have their own list.">
        <Button onClick={() => setOpen({ kind: "form" })}>
          <UserPlus /> Add staff member
        </Button>
      </PageHeader>
      <Panel>
        <TableToolbar search={{ value: list.search, placeholder: "Search name, mobile or job title", onChange: list.setSearch }} filters={[{ label: "Active and removed", value: list.filters.active, options: ACTIVE, onChange: (v) => list.setFilter("active", v) }]} />
        <DataTable
          query={query}
          columns={columns}
          onPage={list.setPage}
          empty={{ title: "Nobody found" }}
          actions={(s) => (
            <RowMenu
              label={`More for ${s.name}`}
              actions={[
                { label: "Edit", icon: Pencil, onSelect: () => setOpen({ kind: "form", staff: s }) },
                s.isActive && Boolean(s.loginRole) && { label: "New temporary password", icon: KeyRound, onSelect: () => setOpen({ kind: "login", staff: s }) },
                s.isActive && { label: "Remove", icon: UserMinus, onSelect: () => setOpen({ kind: "remove", staff: s }), destructive: true },
                !s.isActive && { label: "Restore", icon: RotateCcw, onSelect: () => restore.mutate(s._id) },
              ]}
            />
          )}
        />
      </Panel>
      {open?.kind === "form" && <FormDialog open onClose={close} title={staff ? "Edit staff member" : "Add staff member"} fields={fields} initial={staff ?? { shift: "morning" }} submitLabel={staff ? "Save changes" : "Add"} pending={create.isPending || update.isPending} error={staff ? update.error : create.error} onSubmit={(input) => (staff ? update.mutate({ id: staff._id, input }) : create.mutate(input))} />}
      <ConfirmDialog open={open?.kind === "remove"} onClose={close} title={`Remove ${staff?.name}?`} text="They are signed out and can't sign in any more. You can restore them later." action="Remove" destructive pending={remove.isPending} onConfirm={() => staff && remove.mutate(staff._id)} />
      <ConfirmDialog open={open?.kind === "login"} onClose={close} title="Give a new temporary password?" text={`${staff?.name} is signed out everywhere and must choose a new password.`} action="Continue" pending={login.isPending} onConfirm={() => staff && login.mutate(staff._id)} />
      <AccessDialog access={access} onClose={() => setAccess(null)} />
    </>
  );
}
