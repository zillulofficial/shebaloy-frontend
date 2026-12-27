"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { registrationService } from "@/src/apiservice/registrationService";
import { DataTable, type Column } from "@/src/components/DataTable/DataTable";
import { TableToolbar } from "@/src/components/DataTable/TableToolbar";
import { ConfirmDialog } from "@/src/components/shared/ConfirmDialog";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { useAction } from "@/src/hooks/useAction";
import { useListState } from "@/src/hooks/useListState";
import { telLink } from "@/src/lib/contact";
import { age, formatDate, formatMoment, label } from "@/src/lib/format";
import { REQUEST_STATUSES } from "@/src/lib/options";
import type { AccountRequest } from "@/src/types/auth.types";

const ANSWERS: Record<AccountRequest["status"], string> = { pending: "Waiting for you", approved: "Approved, code not used yet", completed: "Account ready", rejected: "Rejected" };

const columns: Column<AccountRequest>[] = [
  { header: "Person", cell: (r) => <><span className="block font-semibold">{r.name}</span><span className="text-muted-foreground">{label(r.gender)}, {age(r.dateOfBirth)}</span></> },
  { header: "Contact", cell: (r) => <><a href={telLink(r.phone)} className="block text-primary tabular-nums hover:underline">{r.phone}</a>{r.email && <span className="block break-all text-muted-foreground">{r.email}</span>}</> },
  { header: "Date of birth", cell: (r) => formatDate(r.dateOfBirth) },
  { header: "Code by", cell: (r) => (r.channel === "sms" ? "SMS" : "Email") },
  { header: "Asked", cell: (r) => formatMoment(r.createdAt) },
  { header: "Answer", cell: (r) => <><span className="block font-semibold">{ANSWERS[r.status]}</span>{r.decidedBy && <span className="block text-muted-foreground">By {r.decidedBy}</span>}{r.rejectReason && <span className="block text-muted-foreground">{r.rejectReason}</span>}</> },
];

export function RegistrationList() {
  const list = useListState({ status: "pending" });
  const query = useQuery({ queryKey: ["account-requests", list.params], queryFn: () => registrationService.list(list.params), placeholderData: keepPreviousData, refetchInterval: 60_000 });
  const [rejecting, setRejecting] = useState<AccountRequest>();
  const approve = useAction(registrationService.approve);
  const sendCode = useAction(registrationService.sendCode);
  const reject = useAction(registrationService.reject, () => setRejecting(undefined));
  return (
    <>
      <PageHeader title="Account requests" description="People who want a patient account. When you approve one, a code goes to that person, and they choose their own username and password." />
      <Panel>
        <TableToolbar search={{ value: list.search, placeholder: "Search a name, number or email", onChange: list.setSearch }} filters={[{ label: "All requests", value: list.filters.status, options: REQUEST_STATUSES, onChange: (v) => list.setFilter("status", v) }]} />
        <DataTable
          query={query}
          columns={columns}
          onPage={list.setPage}
          empty={{ title: "No requests here", text: "New requests from the website appear here." }}
          actions={(r) => (
            <>
              {r.status === "pending" && (
                <>
                  <Button size="sm" pending={approve.isPending && approve.variables === r._id} disabled={approve.isPending} onClick={() => approve.mutate(r._id)}>
                    Approve
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setRejecting(r)}>
                    Reject
                  </Button>
                </>
              )}
              {r.status === "approved" && (
                <Button variant="outline" size="sm" pending={sendCode.isPending && sendCode.variables === r._id} disabled={sendCode.isPending} onClick={() => sendCode.mutate(r._id)}>
                  Send a new code
                </Button>
              )}
            </>
          )}
        />
      </Panel>
      <ConfirmDialog key={rejecting?._id} open={Boolean(rejecting)} onClose={() => setRejecting(undefined)} title={`Reject the request of ${rejecting?.name ?? ""}?`} text="No account is made and no message is sent. This person can ask again." action="Reject request" destructive reason={{ label: "Reason, for hospital staff only (optional)" }} pending={reject.isPending} onConfirm={(reason) => rejecting && reject.mutate({ id: rejecting._id, reason })} />
    </>
  );
}
