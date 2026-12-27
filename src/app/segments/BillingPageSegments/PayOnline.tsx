"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, CreditCard, Loader2, Smartphone } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { paymentService } from "@/src/apiservice/paymentService";
import { DrawnTick } from "@/src/components/motion/DrawnTick";
import { Panel } from "@/src/components/shared/Panel";
import { errorMessage } from "@/src/lib/api";
import { money } from "@/src/lib/format";
import { gatewayName } from "@/src/lib/options";
import type { Gateway, Invoice, OnlinePayment } from "@/src/types/office.types";

const WAYS: Record<Gateway, { title: string; text: string; icon: typeof CreditCard }> = {
  sslcommerz: { title: "bKash, Nagad, card or bank", text: "With SSLCommerz", icon: Smartphone },
  stripe: { title: "International card", text: "With Stripe", icon: CreditCard },
};

/** What the server found out about a payment, in plain words. */
function Result({ payment }: { payment: OnlinePayment }) {
  if (payment.status === "paid")
    return (
      <p role="status" className="flex items-center gap-4 rounded-2xl bg-good-soft p-4 font-semibold text-good">
        <DrawnTick className="size-11 shrink-0" /> {money(payment.amount)} paid with {gatewayName(payment.gateway)}
      </p>
    );
  const text = {
    pending: "The payment is not finished. If you did pay, open this bill again in a few minutes.",
    failed: "The payment did not go through. You can try again.",
    extra: `Your ${money(payment.amount)} arrived, but this bill was already settled. The billing desk will give it back.`,
    returned: `Your extra ${money(payment.amount)} was given back.`,
  }[payment.status];
  return <p role="status" className="rounded-2xl border bg-card p-5 shadow-card">{text}</p>;
}

/** Online payment on the patient's own bill. The card or wallet details are typed on the gateway's page, never here. */
export function PayOnline({ invoice }: { invoice: Invoice }) {
  const client = useQueryClient();
  const open = invoice.status === "unpaid" || invoice.status === "partial";
  const back = useSearchParams().get("payment");
  const options = useQuery({ queryKey: ["payments", "options", invoice._id], queryFn: () => paymentService.options(invoice._id) });
  const { mutate: check, ...checking } = useMutation({ mutationFn: paymentService.check, onSuccess: () => client.invalidateQueries() });
  const [leaving, setLeaving] = useState(false);
  const start = useMutation({
    mutationFn: paymentService.start,
    onSuccess: ({ data }) => {
      setLeaving(true);
      window.location.assign(data.url);
    },
    // The bill may have been paid in the meantime
    onError: () => client.invalidateQueries({ queryKey: ["billing"] }),
  });

  // Just back from the gateway, or a payment that was started earlier and never heard of again
  const asked = useRef("");
  const known = back ?? options.data?.waiting;
  useEffect(() => {
    if (!known || asked.current) return;
    asked.current = known;
    check(known);
  }, [known, check]);
  // The browser's back button brings this page back as it was left
  useEffect(() => {
    const again = (event: PageTransitionEvent) => event.persisted && setLeaving(false);
    window.addEventListener("pageshow", again);
    return () => window.removeEventListener("pageshow", again);
  }, []);

  const result = checking.data?.data;
  // An old, unfinished try is not news
  const news = result && (back || result.status !== "pending") && !(result.status === "failed" && !back);
  const outcome = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (back && result) outcome.current?.scrollIntoView({ block: "nearest" });
  }, [back, result]);
  const gateways = options.data?.gateways ?? [];
  const busy = start.isPending || leaving;
  const testing = gateways.length > 0;
  return (
    <>
      {checking.isPending && (
        <p role="status" className="flex items-center gap-3 rounded-2xl border bg-card p-5 shadow-card">
          <Loader2 className="size-5 shrink-0 animate-spin text-primary" aria-hidden /> Checking your payment
        </p>
      )}
      {checking.error && back && <p role="alert" className="rounded-2xl border bg-card p-5 shadow-card">{errorMessage(checking.error)}</p>}
      {/* On a phone the bill can be above it */}
      {news && (
        <div ref={outcome} className="scroll-my-24">
          <Result payment={result} />
        </div>
      )}
      {open && testing && !checking.isPending && (
        <Panel title="Pay online">
          <p className="mb-4 text-muted-foreground">
            Pay <strong className="text-foreground tabular-nums">{money(invoice.due)}</strong> on a secure page, then you come back here.
          </p>
          <ul className="space-y-3">
            {gateways.map((g) => {
              const { title, text, icon: Icon } = WAYS[g];
              const chosen = busy && start.variables?.gateway === g;
              return (
                <li key={g}>
                  <Button variant="outline" disabled={busy} onClick={() => start.mutate({ invoiceId: invoice._id, gateway: g })} className="h-auto w-full justify-start gap-3 rounded-2xl p-4 text-left whitespace-normal">
                    <Icon className="size-5 text-primary" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{title}</span>
                      <span className="block text-sm font-normal text-muted-foreground">{chosen ? "Opening the payment page" : text}</span>
                    </span>
                    {chosen ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <ChevronRight className="size-5 text-muted-foreground" aria-hidden />}
                  </Button>
                </li>
              );
            })}
          </ul>
          {start.error && <p role="alert" className="mt-4 font-medium text-destructive">{errorMessage(start.error)}</p>}
          <p className="mt-4 text-sm text-muted-foreground">Test mode: no real money is taken.</p>
        </Panel>
      )}
      {open && options.isLoading && <Skeleton className="h-64 rounded-2xl" />}
      {open && !options.isLoading && <p className="rounded-2xl border bg-card p-5 shadow-card">{testing ? "Or pay" : `Please pay ${money(invoice.due)}`} at the reception desk, by cash, card, bKash or Nagad.</p>}
    </>
  );
}
