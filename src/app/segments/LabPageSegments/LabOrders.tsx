"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Ban } from "lucide-react";
import * as m from "motion/react-m";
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
import { QueryView } from "@/src/components/shared/States";
import { StatusBadge, statusText } from "@/src/components/shared/StatusBadge";
import { useAction } from "@/src/hooks/useAction";
import { useListState } from "@/src/hooks/useListState";
import { formatMoment } from "@/src/lib/format";
import type { LabOrder, LabStatus } from "@/src/types/care.types";
import { LabResults } from "./LabResults";
import { ResultForm } from "./ResultForm";

const STATUSES: LabStatus[] = ["requested", "sample_collected", "completed", "cancelled"];
/** The most one list can ask for. */
const MOST = 100;
const columns: Column<LabOrder>[] = [
  { header: "Patient", cell: (o) => <Person name={o.patientId.name} detail={o.patientId.patientNo} /> },
  { header: "Request", cell: (o) => <><span className="block font-medium">{o.orderNo}</span><span className="text-muted-foreground">{formatMoment(o.createdAt)}</span></> },
  { header: "Tests", cell: (o) => <>{o.tests.map((t) => t.name).join(", ")}{o.instructions && <span className="block text-muted-foreground">{o.instructions}</span>}</> },
  { header: "Doctor", cell: (o) => o.doctorId.name },
  { header: "Status", cell: (o) => <StatusBadge status={o.status} /> },
];

/** The requests that wait for the same next step, the oldest first. */
function WorkList({ title, status, search, actions }: { title: string; status: LabStatus; search?: string; actions: (order: LabOrder) => React.ReactNode }) {
  const params = { page: 1, limit: MOST, status, ...(search && { search }) };
  const query = useQuery({ queryKey: ["lab", params], queryFn: () => labService.orders(params), placeholderData: keepPreviousData });
  const total = query.data?.total ?? 0;
  return (
    <Panel title={title} description={total > MOST ? `The newest ${MOST} of ${total}. Search to find an older one.` : "Oldest first"} action={query.data && <span className="grid h-8 min-w-8 place-items-center rounded-full bg-secondary px-2.5 font-display font-bold text-primary tabular-nums">{total}</span>}>
      <QueryView query={query} rows={3}>
        {({ items }) =>
          items.length ? (
            <ol className="space-y-3">
              {[...items].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.orderNo.localeCompare(b.orderNo)).map((o) => (
                <m.li key={o._id} layout="position" className="rounded-xl bg-background p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <Person name={o.patientId.name} detail={o.patientId.patientNo} />
                    <p className="text-sm sm:text-right">
                      <span className="block font-medium">{o.orderNo}</span>
                      <span className="text-muted-foreground">{formatMoment(o.createdAt)}</span>
                    </p>
                  </div>
                  <p className="mt-3 font-medium">{o.tests.map((t) => t.name).join(", ")}</p>
                  {o.instructions && <p className="text-sm">{o.instructions}</p>}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-muted-foreground">{o.doctorId.name}</p>
                    <div className="flex gap-1">{actions(o)}</div>
                  </div>
                </m.li>
              ))}
            </ol>
          ) : (
            <p className="py-4 text-muted-foreground">{search ? "No match here." : "Nothing is waiting."}</p>
          )
        }
      </QueryView>
    </Panel>
  );
}

/** The doctor's own requests, or the whole laboratory's work, grouped by what has to happen next. */
export function LabOrders({ embedded }: { embedded?: boolean }) {
  const { can } = useAuth();
  const [open, setOpen] = useState<{ kind: "enter" | "view" | "cancel"; order: LabOrder } | null>(null);
  const list = useListState({ status: "" });
  const isLab = can("lab.process");
  const grouped = isLab && !list.filters.status;
  const params = grouped ? { ...list.params, status: "completed" } : list.params;
  const query = useQuery({ queryKey: ["lab", params], queryFn: () => labService.orders(params), placeholderData: keepPreviousData });
  const collect = useAction(labService.collect);
  const cancel = useAction(labService.cancel, () => setOpen(null));
  const actions = (o: LabOrder) => (
    <>
      {isLab && o.status === "requested" && <Button size="sm" disabled={collect.isPending} onClick={() => collect.mutate(o._id)}>Sample collected</Button>}
      {isLab && o.status === "sample_collected" && <Button size="sm" onClick={() => setOpen({ kind: "enter", order: o })}>Enter results</Button>}
      {o.status === "completed" && <Button size="sm" variant="outline" onClick={() => setOpen({ kind: "view", order: o })}>See results</Button>}
      <RowMenu label={`More for ${o.orderNo}`} actions={[o.status === "requested" && { label: "Cancel request", icon: Ban, onSelect: () => setOpen({ kind: "cancel", order: o }), destructive: true }]} />
    </>
  );
  const toolbar = <TableToolbar search={{ value: list.search, placeholder: "Search patient or request number", onChange: list.setSearch }} filters={[{ label: isLab ? "By next step" : "All statuses", value: list.filters.status, options: STATUSES.map((s) => ({ value: s, label: statusText(s) })), onChange: (v) => list.setFilter("status", v) }]} />;
  return (
    <>
      {!embedded && <PageHeader title="Laboratory" description={isLab ? undefined : "The tests you asked for."} />}
      {grouped && (
        <>
          {toolbar}
          <div className="mb-6 grid items-start gap-6 xl:grid-cols-2">
            <WorkList title="Samples to collect" status="requested" search={list.params.search} actions={actions} />
            <WorkList title="Results to enter" status="sample_collected" search={list.params.search} actions={actions} />
          </div>
        </>
      )}
      <Panel title={grouped ? "Finished" : embedded ? "Requests" : undefined}>
        {!grouped && toolbar}
        <DataTable query={query} columns={columns} onPage={list.setPage} empty={{ title: "No lab requests here" }} actions={actions} />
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
