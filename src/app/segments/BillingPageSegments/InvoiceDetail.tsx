"use client";

import { useQuery } from "@tanstack/react-query";
import { Ban, Printer, Undo2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { billingService } from "@/src/apiservice/billingService";
import { paymentService } from "@/src/apiservice/paymentService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import type { FieldConfig } from "@/src/components/forms/Field";
import { FormDialog } from "@/src/components/forms/FormDialog";
import { RecordForm } from "@/src/components/forms/RecordForm";
import { ConfirmDialog } from "@/src/components/shared/ConfirmDialog";
import { Logo } from "@/src/components/shared/Logo";
import { DrawnTick } from "@/src/components/motion/DrawnTick";
import { Panel } from "@/src/components/shared/Panel";
import { QueryView } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { PdfButton } from "@/src/components/shared/PdfButton";
import { useAction } from "@/src/hooks/useAction";
import { useHospital } from "@/src/hooks/useHospital";
import { formatMoment, momentDate, money } from "@/src/lib/format";
import { cn } from "@/lib/utils";
import { gatewayName, methodName, PAYMENT_METHODS, REFUND_METHODS } from "@/src/lib/options";
import type { DeskMethod, Invoice, PaymentMethod } from "@/src/types/office.types";
import { PayOnline } from "./PayOnline";

const paymentFields: FieldConfig[] = [
  { name: "amount", label: "Amount (৳)", type: "money", required: true },
  { name: "method", label: "Paid by", type: "select", options: PAYMENT_METHODS, required: true },
  { name: "reference", label: "Transaction or receipt number", wide: true },
];

const refundFields: FieldConfig[] = [
  { name: "amount", label: "Amount to give back (৳)", type: "money", required: true },
  { name: "method", label: "Given by", type: "select", options: REFUND_METHODS, required: true },
  { name: "reason", label: "Reason", required: true, wide: true },
];

function InvoiceSheet({ invoice: i }: { invoice: Invoice }) {
  const hospital = useHospital();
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
        {([["Subtotal", i.subtotal], ["Discount", -i.discount], ["Total", i.total], ["Paid", i.paid], ["Refunded", -(i.refunded ?? 0)]] as const).filter(([name, value]) => !["Discount", "Refunded"].includes(name) || value).map(([name, value]) => (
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
            {i.refunds?.map((r, n) => (
              <li key={`refund-${n}`} className="flex justify-between gap-3 py-2.5">
                <span>
                  Refund by {methodName(r.method)}: {r.reason}
                  <span className="block text-sm text-muted-foreground">{formatMoment(r.at)}, given by {r.refundedBy}</span>
                </span>
                <span className="font-semibold tabular-nums">{money(-r.amount)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {hospital?.invoiceNote && <p className="mt-8 text-sm whitespace-pre-line text-muted-foreground">{hospital.invoiceNote}</p>}
    </article>
  );
}

/** Money that came in online after the bill was already settled. The desk sends it back through the gateway, then ticks it off here. */
function ExtraMoney({ invoiceId, mayReturn }: { invoiceId: string; mayReturn: boolean }) {
  const extras = useQuery({ queryKey: ["payments", "extra", invoiceId], queryFn: () => paymentService.extras(invoiceId) });
  const done = useAction(paymentService.returned);
  return extras.data?.map((e) => (
    <div key={e._id} role="status" className="space-y-3 rounded-2xl border bg-card p-5 shadow-card">
      <p className="font-semibold">Paid twice: give back {money(e.amount)}</p>
      <p className="text-muted-foreground">This money came with {gatewayName(e.gateway)} on {formatMoment(e.updatedAt)}, when the bill was already settled. Refund it in {gatewayName(e.gateway)}{e.reference && <>, payment <span className="break-all">{e.reference}</span></>}.</p>
      {mayReturn && (
        <Button variant="outline" className="w-full" pending={done.isPending} onClick={() => done.mutate(e._id)}>
          <Undo2 /> It is given back
        </Button>
      )}
    </div>
  ));
}

/** One bill, for the desk (collect, void) and for the patient (read, print). */
export function InvoiceDetail({ id, own = false }: { id: string; own?: boolean }) {
  const { can } = useAuth();
  const [voiding, setVoiding] = useState(false);
  const [refunding, setRefunding] = useState(false);
  const query = useQuery({ queryKey: ["billing", id], queryFn: () => (own ? billingService.getMine(id) : billingService.get(id)) });
  const pay = useAction((input: { amount: number; method: DeskMethod; reference?: string }) => billingService.pay(id, input));
  const refund = useAction((input: { amount: number; method: PaymentMethod; reason: string }) => billingService.refund(id, input), () => setRefunding(false));
  const voidBill = useAction((reason: string) => billingService.void(id, reason), () => setVoiding(false));
  return (
    <QueryView query={query}>
      {(invoice) => {
        const kept = invoice.paid - (invoice.refunded ?? 0);
        const open = invoice.status === "unpaid" || invoice.status === "partial";
        return (
          <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <InvoiceSheet invoice={invoice} />
            {/* On a phone, paying comes before the bill */}
            <div className={cn("no-print space-y-4", own && open && "max-xl:order-first")}>
              {own ? <PayOnline invoice={invoice} /> : <ExtraMoney invoiceId={invoice._id} mayReturn={can("billing.refund")} />}
              <PdfButton className="w-full" name={invoice.invoiceNo} make={async (h) => (await import("@/src/lib/pdf/bill")).billPdf(invoice, h)} />
              <Button variant="outline" className="w-full" onClick={() => window.print()}>
                <Printer /> Print
              </Button>
              {pay.isSuccess && (
                <p key={pay.submittedAt} role="status" className="flex items-center gap-4 rounded-2xl bg-good-soft p-4 font-semibold text-good">
                  <DrawnTick className="size-11 shrink-0" /> Payment saved
                </p>
              )}
              {open && can("billing.collect") && (
                <Panel title="Receive payment">
                  <RecordForm key={invoice.due} fields={paymentFields} initial={{ amount: invoice.due, method: "cash" }} submitLabel="Receive payment" pending={pay.isPending} error={pay.error} onSubmit={(v) => pay.mutate(v as { amount: number; method: DeskMethod; reference?: string })} />
                </Panel>
              )}
              {kept > 0 && invoice.status !== "void" && can("billing.refund") && (
                <Button variant="outline" className="w-full" onClick={() => setRefunding(true)}>
                  <Undo2 /> Give a refund
                </Button>
              )}
              {kept === 0 && invoice.status !== "void" && can("billing.void") && (
                <Button variant="destructive" className="w-full" onClick={() => setVoiding(true)}>
                  <Ban /> Void this bill
                </Button>
              )}
            </div>
            {refunding && <FormDialog open onClose={() => setRefunding(false)} title={`Refund ${invoice.invoiceNo}`} description={`Up to ${money(kept)} can be given back. The amount still due does not change.`} fields={refundFields} initial={{ amount: kept, method: invoice.payments[0]?.method ?? "cash" }} submitLabel="Record refund" pending={refund.isPending} error={refund.error} onSubmit={(v) => refund.mutate(v as { amount: number; method: PaymentMethod; reason: string })} />}
            <ConfirmDialog open={voiding} onClose={() => setVoiding(false)} title={`Void ${invoice.invoiceNo}?`} text="The bill stays on record but no longer counts. Its visits and tests can be billed again." action="Void bill" destructive reason={{ label: "Reason", required: true }} pending={voidBill.isPending} onConfirm={(reason) => voidBill.mutate(reason)} />
          </div>
        );
      }}
    </QueryView>
  );
}
