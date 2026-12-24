"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Ban } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { labService } from "@/src/apiservice/labService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { DataTable, type Column } from "@/src/components/DataTable/DataTable";
import { RowMenu } from "@/src/components/DataTable/RowMenu";
import { TableToolbar } from "@/src/components/DataTable/TableToolbar";
import { Person } from "@/src/components/shared/Avatar";
import { ConfirmDialog } from "@/src/components/shared/ConfirmDialog";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { StatusBadge, statusText } from "@/src/components/shared/StatusBadge";
import { useAction } from "@/src/hooks/useAction";
import { useListState } from "@/src/hooks/useListState";
import { formatMoment } from "@/src/lib/format";
import type { LabOrder, LabStatus } from "@/src/types/care.types";
import { LabResults } from "./LabResults";
import { ResultForm } from "./ResultForm";

const STATUSES: LabStatus[] = ["requested", "sample_collected", "completed", "cancelled"];
const columns: Column<LabOrder>[] = [
  { header: "Patient", cell: (o) => <Person name={o.patientId.name} detail={o.patientId.patientNo} /> },
  { header: "Request", cell: (o) => <><span className="block font-medium">{o.orderNo}</span><span className="text-muted-foreground">{formatMoment(o.createdAt)}</span></> },
  { header: "Tests", cell: (o) => <>{o.tests.map((t) => t.name).join(", ")}{o.instructions && <span className="block text-muted-foreground">{o.instructions}</span>}</> },
  { header: "Doctor", cell: (o) => o.doctorId.name },
  { header: "Status", cell: (o) => <StatusBadge status={o.status} /> },
];

/** The doctor's own requests, or the whole laboratory's work list. */
export function LabOrders({ embedded }: { embedded?: boolean }) {
  const { can } = useAuth();
  const [open, setOpen] = useState<{ kind: "enter" | "view" | "cancel"; order: LabOrder } | null>(null);
  const list = useListState({ status: "" });
  const query = useQuery({ queryKey: ["lab", list.params], queryFn: () => labService.orders(list.params), placeholderData: keepPreviousData });
  const collect = useAction(labService.collect);
  const cancel = useAction(labService.cancel, () => setOpen(null));
  const isLab = can("lab.process");
  return (
    <>
      {!embedded && <PageHeader title="Laboratory" description={isLab ? undefined : "The tests you asked for."} />}
      <Panel title={embedded ? "Requests" : undefined}>
        <TableToolbar search={{ value: list.search, placeholder: "Search patient or request number", onChange: list.setSearch }} filters={[{ label: "All statuses", value: list.filters.status, options: STATUSES.map((s) => ({ value: s, label: statusText(s) })), onChange: (v) => list.setFilter("status", v) }]} />
        <DataTable
          query={query}
          columns={columns}
          onPage={list.setPage}
          empty={{ title: "No lab requests here" }}
          actions={(o) => (
            <>
              {isLab && o.status === "requested" && <Button size="sm" disabled={collect.isPending} onClick={() => collect.mutate(o._id)}>Sample collected</Button>}
              {isLab && o.status === "sample_collected" && <Button size="sm" onClick={() => setOpen({ kind: "enter", order: o })}>Enter results</Button>}
              {o.status === "completed" && <Button size="sm" variant="outline" onClick={() => setOpen({ kind: "view", order: o })}>See results</Button>}
              <RowMenu label={`More for ${o.orderNo}`} actions={[o.status === "requested" && { label: "Cancel request", icon: Ban, onSelect: () => setOpen({ kind: "cancel", order: o }), destructive: true }]} />
            </>
          )}
        />
      </Panel>
      {open?.kind === "enter" && <ResultForm order={open.order} onClose={() => setOpen(null)} />}
      <Dialog open={open?.kind === "view"} onOpenChange={(next) => !next && setOpen(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{open?.order.patientId.name}</DialogTitle>
          </DialogHeader>
          {open && <LabResults orders={[open.order]} />}
        </DialogContent>
      </Dialog>
      <ConfirmDialog open={open?.kind === "cancel"} onClose={() => setOpen(null)} title="Cancel this lab request?" text={`${open?.order.orderNo} for ${open?.order.patientId.name}. The laboratory won't do these tests.`} action="Cancel request" destructive pending={cancel.isPending} onConfirm={() => open && cancel.mutate(open.order._id)} />
    </>
  );
}
