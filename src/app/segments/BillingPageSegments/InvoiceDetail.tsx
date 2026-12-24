"use client";

import { useQuery } from "@tanstack/react-query";
import { Ban, Printer } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { billingService } from "@/src/apiservice/billingService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import type { FieldConfig } from "@/src/components/forms/Field";
import { RecordForm } from "@/src/components/forms/RecordForm";
import { ConfirmDialog } from "@/src/components/shared/ConfirmDialog";
import { Logo } from "@/src/components/shared/Logo";
import { Panel } from "@/src/components/shared/Panel";
import { QueryView } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { useAction } from "@/src/hooks/useAction";
import { formatMoment, momentDate, money } from "@/src/lib/format";
import { methodName, PAYMENT_METHODS } from "@/src/lib/options";
import type { Invoice, PaymentMethod } from "@/src/types/office.types";

const paymentFields: FieldConfig[] = [
  { name: "amount", label: "Amount (৳)", type: "money", required: true },
  { name: "method", label: "Paid by", type: "select", options: PAYMENT_METHODS, required: true },
  { name: "reference", label: "Transaction or receipt number", wide: true },
];

function InvoiceSheet({ invoice: i }: { invoice: Invoice }) {
  return (
    <article className="print-sheet min-w-0 rounded-2xl border bg-card shadow-card p-6 sm:p-8">
      <header className="flex flex-wrap items-start justify-between gap-6 border-b pb-6">
        <Logo />
        <div className="sm:text-right">
          <h1 className="text-2xl font-bold text-foreground">Bill {i.invoiceNo}</h1>
          <p className="mb-2 text-muted-foreground">{momentDate(i.createdAt)}</p>
          <StatusBadge status={i.status} />
        </div>
      </header>
      <div className="py-6">
        <p className="text-sm text-muted-foreground">Patient</p>
        <p className="text-lg font-semibold">{i.patientId.name}</p>
        <p className="text-muted-foreground">{[i.patientId.patientNo, i.patientId.phone, i.patientId.address].filter(Boolean).join(", ")}</p>
      </div>
      <table className="w-full text-left">
        <thead>
          <tr className="border-b text-sm text-muted-foreground">
            <th scope="col" className="pb-2 font-medium">Item</th>
            <th scope="col" className="hidden pb-2 text-right font-medium sm:table-cell">Quantity</th>
            <th scope="col" className="hidden pb-2 text-right font-medium sm:table-cell">Price</th>
            <th scope="col" className="pb-2 text-right font-medium">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {i.items.map((item, n) => (
            <tr key={n} className="align-top">
              <td className="py-3 pr-3">{item.description}</td>
              <td className="hidden py-3 text-right tabular-nums sm:table-cell">{item.quantity}</td>
              <td className="hidden py-3 text-right tabular-nums sm:table-cell">{money(item.unitPrice)}</td>
              <td className="py-3 text-right font-medium tabular-nums">{money(item.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <dl className="ml-auto max-w-xs space-y-2 border-t pt-4">
        {([["Subtotal", i.subtotal], ["Discount", -i.discount], ["Total", i.total], ["Paid", i.paid]] as const).filter(([name, value]) => name !== "Discount" || value).map(([name, value]) => (
          <div key={name} className="flex justify-between">
            <dt>{name}</dt>
            <dd className="tabular-nums">{money(value)}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between border-t pt-2">
          <dt className="font-semibold">Still due</dt>
          <dd className="font-display text-2xl font-bold text-foreground tabular-nums">{money(i.status === "void" ? 0 : i.due)}</dd>
        </div>
      </dl>
      {i.voidReason && <p className="mt-6 rounded-xl bg-muted p-4">This bill was voided: {i.voidReason}</p>}
      {i.payments.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-2 text-lg font-semibold text-foreground">Payments</h2>
          <ul className="divide-y border-y">
            {i.payments.map((p, n) => (
              <li key={n} className="flex justify-between gap-3 py-2.5">
                <span>
                  {methodName(p.method)}
                  {p.reference && `, ${p.reference}`}
                  <span className="block text-sm text-muted-foreground">{formatMoment(p.at)}, received by {p.receivedBy}</span>
                </span>
                <span className="font-semibold tabular-nums">{money(p.amount)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

/** One bill, for the desk (collect, void) and for the patient (read, print). */
export function InvoiceDetail({ id, own = false }: { id: string; own?: boolean }) {
  const { can } = useAuth();
  const [voiding, setVoiding] = useState(false);
  const query = useQuery({ queryKey: ["billing", id], queryFn: () => (own ? billingService.getMine(id) : billingService.get(id)) });
  const pay = useAction((input: { amount: number; method: PaymentMethod; reference?: string }) => billingService.pay(id, input));
  const voidBill = useAction((reason: string) => billingService.void(id, reason), () => setVoiding(false));
  return (
    <QueryView query={query}>
      {(invoice) => {
        const open = invoice.status === "unpaid" || invoice.status === "partial";
        return (
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <InvoiceSheet invoice={invoice} />
            <div className="no-print space-y-4">
              <Button variant="outline" className="w-full" onClick={() => window.print()}>
                <Printer /> Print or save as PDF
              </Button>
              {own && open && <p className="rounded-2xl border bg-card shadow-card p-5">Please pay {money(invoice.due)} at the reception desk, by cash, card, bKash or Nagad.</p>}
              {open && can("billing.collect") && (
                <Panel title="Receive payment">
                  <RecordForm key={invoice.due} fields={paymentFields} initial={{ amount: invoice.due, method: "cash" }} submitLabel="Receive payment" pending={pay.isPending} error={pay.error} onSubmit={(v) => pay.mutate(v as { amount: number; method: PaymentMethod; reference?: string })} />
                </Panel>
              )}
              {invoice.status === "unpaid" && can("billing.void") && (
                <Button variant="destructive" className="w-full" onClick={() => setVoiding(true)}>
                  <Ban /> Void this bill
                </Button>
              )}
            </div>
            <ConfirmDialog open={voiding} onClose={() => setVoiding(false)} title={`Void ${invoice.invoiceNo}?`} text="The bill stays on record but no longer counts. Its visits and tests can be billed again." action="Void bill" destructive reason={{ label: "Reason", required: true }} pending={voidBill.isPending} onConfirm={(reason) => voidBill.mutate(reason)} />
          </div>
        );
      }}
    </QueryView>
  );
}
