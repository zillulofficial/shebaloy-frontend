import type { Metadata } from "next";
import { InvoiceList } from "@/src/app/segments/BillingPageSegments/InvoiceList";

export const metadata: Metadata = { title: "Billing" };

export default function Page() {
  return <InvoiceList />;
}
