"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { billingService } from "@/src/apiservice/billingService";
import { PatientPicker, type PickedPatient } from "@/src/components/forms/PatientPicker";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { QueryView } from "@/src/components/shared/States";
import { useAction } from "@/src/hooks/useAction";
import { money, toPaisa } from "@/src/lib/format";

type Extra = { id: number; description: string; quantity: string; price: string };

export function CreateInvoice() {
  const router = useRouter();
  const [patient, setPatient] = useState<PickedPatient | null>(null);
  // Everything unbilled is ticked at first, so only the exceptions are remembered
  const [skipped, setSkipped] = useState<string[]>([]);
  const [extras, setExtras] = useState<Extra[]>([]);
  const [discount, setDiscount] = useState("");
  const query = useQuery({ queryKey: ["charges", patient?._id], queryFn: () => billingService.charges(patient!._id), enabled: Boolean(patient), staleTime: 0 });
  const create = useAction(billingService.create, (invoice) => router.push(`/dashboard/billing/${invoice._id}`));

  const chosen = (query.data ?? []).filter((c) => !skipped.includes(c.key));
  const ready = extras.filter((e) => e.description.trim() && Number(e.quantity) >= 1).map((e) => ({ description: e.description.trim(), quantity: Math.floor(Number(e.quantity)), unitPrice: toPaisa(e.price) }));
  const subtotal = [...chosen, ...ready].reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
  const total = subtotal - toPaisa(discount);
  const edit = (id: number, part: Partial<Extra>) => setExtras((list) => list.map((e) => (e.id === id ? { ...e, ...part } : e)));

  return (
    <>
      <PageHeader title="New bill" description="Visits, lab tests and room days that are not billed yet are added for you." />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Panel>
            <PatientPicker
              value={patient}
              onChange={(p) => {
                setPatient(p);
                setSkipped([]);
              }}
            />
          </Panel>
          {patient && (
            <Panel title="Not billed yet">
              <QueryView query={query} rows={2}>
                {(charges) =>
                  charges.length ? (
                    <ul className="divide-y">
                      {charges.map((c) => (
                        <li key={c.key}>
                          <label className="flex cursor-pointer items-center gap-3 py-3">
                            <input type="checkbox" className="size-5 shrink-0 accent-primary" checked={!skipped.includes(c.key)} onChange={(e) => setSkipped((list) => (e.target.checked ? list.filter((k) => k !== c.key) : [...list, c.key]))} />
                            <span className="min-w-0 flex-1">
                              {c.description}
                              {c.quantity > 1 && <span className="text-muted-foreground">, {c.quantity} at {money(c.unitPrice)}</span>}
                            </span>
                            <span className="font-semibold tabular-nums">{money(c.quantity * c.unitPrice)}</span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-muted-foreground">Everything is billed. You can still add other items below.</p>
                  )
                }
              </QueryView>
            </Panel>
          )}
          {patient && (
            <Panel
              title="Other items"
              action={
                <Button variant="outline" size="sm" onClick={() => setExtras((list) => [...list, { id: Date.now(), description: "", quantity: "1", price: "" }])}>
                  <Plus /> Add item
                </Button>
              }
            >
              {extras.length ? (
                <ul className="space-y-3">
                  {extras.map((e) => (
                    <li key={e.id} className="flex flex-wrap gap-2">
                      <Input aria-label="Item" placeholder="Bandage, dressing, medicine" value={e.description} maxLength={120} onChange={(x) => edit(e.id, { description: x.target.value })} className="min-w-48 flex-1" />
                      <Input aria-label="Quantity" type="number" min={1} value={e.quantity} onChange={(x) => edit(e.id, { quantity: x.target.value })} className="w-20" />
                      <Input aria-label="Price each in taka" type="number" min={0} step="0.01" placeholder="Price ৳" value={e.price} onChange={(x) => edit(e.id, { price: x.target.value })} className="w-28" />
                      <Button variant="ghost" size="icon" aria-label="Remove this item" onClick={() => setExtras((list) => list.filter((x) => x.id !== e.id))}>
                        <X />
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted-foreground">For anything that isn&apos;t a visit, a lab test or a room.</p>
              )}
            </Panel>
          )}
        </div>
        <Panel title="Total" className="lg:sticky lg:top-24">
          <dl className="space-y-3">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd className="tabular-nums">{money(subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt>
                <label htmlFor="discount">Discount (৳)</label>
              </dt>
              <dd>
                <Input id="discount" type="number" min={0} step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} className="w-28 text-right" />
              </dd>
            </div>
            <div className="flex items-baseline justify-between border-t pt-3">
              <dt className="font-semibold">To pay</dt>
              <dd className="font-display text-3xl font-bold text-foreground tabular-nums">{money(Math.max(0, total))}</dd>
            </div>
          </dl>
          {total < 0 && <p className="mt-2 text-sm text-destructive">The discount is more than the bill.</p>}
          <Button className="mt-5 w-full" disabled={!patient || total < 0 || !(chosen.length + ready.length) || create.isPending} onClick={() => patient && create.mutate({ patientId: patient._id, sources: chosen.map((c) => c.key), extras: ready, discount: toPaisa(discount) })}>
            {create.isPending ? "Creating…" : "Create bill"}
          </Button>
        </Panel>
      </div>
    </>
  );
}
