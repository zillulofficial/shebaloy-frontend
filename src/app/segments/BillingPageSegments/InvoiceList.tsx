"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { billingService } from "@/src/apiservice/billingService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { DataTable, type Column } from "@/src/components/DataTable/DataTable";
import { TableToolbar } from "@/src/components/DataTable/TableToolbar";
import { Person } from "@/src/components/shared/Avatar";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { StatusBadge, statusText } from "@/src/components/shared/StatusBadge";
import { useListState } from "@/src/hooks/useListState";
import { momentDate, money } from "@/src/lib/format";
import type { Invoice, InvoiceStatus } from "@/src/types/office.types";

const STATUSES: InvoiceStatus[] = ["unpaid", "partial", "paid", "refunded", "void"];
const columns: Column<Invoice>[] = [
  { header: "Patient", cell: (i) => <Person name={i.patientId.name} detail={i.patientId.phone} /> },
  { header: "Bill", cell: (i) => <><span className="block font-medium">{i.invoiceNo}</span><span className="text-muted-foreground">{momentDate(i.createdAt)}</span></> },
  { header: "Total", cell: (i) => <span className="tabular-nums">{money(i.total)}</span> },
  { header: "Still due", cell: (i) => <span className="font-semibold tabular-nums">{money(i.status === "void" ? 0 : i.due)}</span> },
  { header: "Status", cell: (i) => <StatusBadge status={i.status} /> },
];

export function InvoiceList() {
  const { can } = useAuth();
  const list = useListState({ status: "" });
  const query = useQuery({ queryKey: ["billing", list.params], queryFn: () => billingService.list(list.params), placeholderData: keepPreviousData });
  return (
    <>
      <PageHeader title="Billing">
        {can("billing.create") && (
          <Link href="/dashboard/billing/new" className={buttonVariants()}>
            <Plus /> New bill
          </Link>
        )}
      </PageHeader>
      <Panel>
        <TableToolbar search={{ value: list.search, placeholder: "Search patient or bill number", onChange: list.setSearch }} filters={[{ label: "All bills", value: list.filters.status, options: STATUSES.map((s) => ({ value: s, label: statusText(s) })), onChange: (v) => list.setFilter("status", v) }]} />
        <DataTable
          query={query}
          columns={columns}
          onPage={list.setPage}
          empty={{ title: "No bills here" }}
          actions={(i) => (
            <Link href={`/dashboard/billing/${i._id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
              Open
            </Link>
          )}
        />
      </Panel>
    </>
  );
}
