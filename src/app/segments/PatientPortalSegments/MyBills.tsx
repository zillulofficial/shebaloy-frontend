"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronRight, ReceiptText } from "lucide-react";
import Link from "next/link";
import { billingService } from "@/src/apiservice/billingService";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { EmptyState, QueryView } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { momentDate, money } from "@/src/lib/format";

export function MyBills() {
  const query = useQuery({ queryKey: ["billing", "me"], queryFn: billingService.mine });
  return (
    <>
      <PageHeader title="Your bills" description="Pay at the reception desk by cash, card, bKash or Nagad." />
      <Panel>
        <QueryView query={query}>
          {({ items }) =>
            items.length ? (
              <ul className="divide-y">
                {items.map((i) => (
                  <li key={i._id}>
                    <Link href={`/patient-portal/billing/${i._id}`} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-4 hover:bg-muted/50">
                      <span className="min-w-40 flex-1">
                        <span className="block font-semibold">{i.invoiceNo}</span>
                        <span className="text-sm text-muted-foreground">{momentDate(i.createdAt)}</span>
                      </span>
                      <span className="text-right">
                        <span className="block font-display text-lg font-semibold text-foreground tabular-nums">{money(i.total)}</span>
                        {i.due > 0 && i.status !== "void" && <span className="text-sm">{money(i.due)} to pay</span>}
                      </span>
                      <StatusBadge status={i.status} />
                      <ChevronRight className="hidden size-5 text-muted-foreground sm:block" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState icon={ReceiptText} title="No bills yet" />
            )
          }
        </QueryView>
      </Panel>
    </>
  );
}
