"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { KeyRound, MailCheck, Printer, Trash2, UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { accountService } from "@/src/apiservice/accountService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { DataTable, type Column } from "@/src/components/DataTable/DataTable";
import { TableToolbar } from "@/src/components/DataTable/TableToolbar";
import { AccessDialog } from "@/src/components/shared/AccessDialog";
import { ConfirmDialog } from "@/src/components/shared/ConfirmDialog";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { PdfButton } from "@/src/components/shared/PdfButton";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { useAction } from "@/src/hooks/useAction";
import { useHospital } from "@/src/hooks/useHospital";
import { useListState } from "@/src/hooks/useListState";
import { errorMessage } from "@/src/lib/api";
import { formatMoment } from "@/src/lib/format";
import { ACTIVE, ALL_ROLES, roleName } from "@/src/lib/options";
import type { Account, AccountAccess } from "@/src/types/auth.types";
import type { Hospital } from "@/src/types/setting.types";
import { CreateUserDialog } from "./CreateUserDialog";

const columns: Column<Account>[] = [
  { header: "Person", cell: (a) => <><span className="block font-semibold">{a.name}</span><span className="text-muted-foreground">{roleName(a.role)}</span></> },
  { header: "Username", cell: (a) => (a.username ? <span className="font-medium break-all">{a.username}</span> : <span className="text-muted-foreground">Not chosen</span>) },
  { header: "Mobile number", cell: (a) => <span className="tabular-nums">{a.phone}</span> },
  { header: "Email", cell: (a) => (a.email ? <span className="break-all">{a.email}</span> : <span className="text-muted-foreground">None</span>) },
  { header: "Status", cell: (a) => <><StatusBadge status={a.isActive ? "active" : "inactive"} />{a.isActive && (a.isInvited || a.mustChangePassword) && <span className="mt-1 block text-muted-foreground">{a.isInvited ? "Waiting for their email code" : "Has a temporary password"}</span>}</> },
  { header: "Last sign-in", cell: (a) => (a.lastLoginAt ? formatMoment(a.lastLoginAt) : <span className="text-muted-foreground">Never</span>) },
];

export function AccountList() {
  const { user } = useAuth();
  const hospital = useHospital();
  const list = useListState({ role: "", active: "" });
  const query = useQuery({ queryKey: ["accounts", list.params], queryFn: () => accountService.list(list.params), placeholderData: keepPreviousData });
  const [chosen, setChosen] = useState<Account>();
  const [access, setAccess] = useState<AccountAccess | null>(null);
  const [creating, setCreating] = useState(false);
  const [leaving, setLeaving] = useState<Account>();
  const invite = useAction(accountService.invite);
  const remove = useAction(accountService.remove, () => setLeaving(undefined));
  const [printing, setPrinting] = useState(false);
  const give = useAction(accountService.newPassword, (data) => {
    setChosen(undefined);
    setAccess(data);
  });
  const make = async (of: Hospital) => (await import("@/src/lib/pdf/accounts")).accountListPdf(await accountService.all(list.params), of);
  const print = async () => {
    if (!hospital) return;
    setPrinting(true);
    try {
      const file = await make(hospital);
      (await import("@/src/lib/pdf/accounts")).printPdf(file);
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setPrinting(false);
    }
  };
  // The same rule as the backend's: administrators are left to the super admin
  const mayReset = (a: Account) => a.isActive && a._id !== user?.id && (user?.role === "super_admin" || (a.role !== "admin" && a.role !== "super_admin"));
  const mayDelete = (a: Account) => user?.role === "super_admin" && a._id !== user.id;
  return (
    <>
      <PageHeader title="Accounts" description="Everyone who can sign in. Passwords are never shown. If someone forgets theirs, give a new temporary one.">
        <Button variant="outline" pending={printing} disabled={!hospital} onClick={print}>
          <Printer /> Print list
        </Button>
        <PdfButton name="accounts" make={make} />
        <Button onClick={() => setCreating(true)}>
          <UserPlus /> Create user
        </Button>
      </PageHeader>
      <Panel>
        <TableToolbar
          search={{ value: list.search, placeholder: "Search a name, username, number or email", onChange: list.setSearch }}
          filters={[
            { label: "All roles", value: list.filters.role, options: ALL_ROLES, onChange: (v) => list.setFilter("role", v) },
            { label: "Active and removed", value: list.filters.active, options: ACTIVE, onChange: (v) => list.setFilter("active", v) },
          ]}
        />
        <DataTable
          query={query}
          columns={columns}
          onPage={list.setPage}
          empty={{ title: "No accounts found", text: "Try another name or role." }}
          actions={(a) =>
            (mayReset(a) || mayDelete(a)) && (
              <div className="flex flex-wrap justify-end gap-2">
                {mayReset(a) && a.isInvited && (
                  <Button variant="outline" size="sm" pending={invite.isPending && invite.variables === a._id} onClick={() => invite.mutate(a._id)}>
                    <MailCheck /> Send code again
                  </Button>
                )}
                {mayReset(a) && (
                  <Button variant="outline" size="sm" onClick={() => setChosen(a)}>
                    <KeyRound /> New password
                  </Button>
                )}
                {mayDelete(a) && (
                  <Button variant="destructive" size="sm" aria-label={`Delete the account of ${a.name}`} onClick={() => setLeaving(a)}>
                    <Trash2 /> Delete
                  </Button>
                )}
              </div>
            )
          }
        />
      </Panel>
      {creating && <CreateUserDialog onClose={() => setCreating(false)} />}
      <ConfirmDialog open={Boolean(chosen)} onClose={() => setChosen(undefined)} title={`Give ${chosen?.name ?? ""} a new password?`} text="The old password stops working at once, and this person is signed out everywhere. You get a temporary password to hand over." action="Give new password" pending={give.isPending} onConfirm={() => chosen && give.mutate(chosen._id)} />
      <ConfirmDialog open={Boolean(leaving)} onClose={() => setLeaving(undefined)} title={`Delete ${leaving?.name ?? ""} for good?`} text="This can't be undone. They are signed out at once, and their mobile number and email can be used again. Appointments, prescriptions, lab reports and bills are kept." action="Delete for good" destructive pending={remove.isPending} onConfirm={() => leaving && remove.mutate(leaving._id)} />
      <AccessDialog access={access} onClose={() => setAccess(null)} />
    </>
  );
}
