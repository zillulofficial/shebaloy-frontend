import type { Metadata } from "next";
import { InvoiceDetail } from "@/src/app/segments/BillingPageSegments/InvoiceDetail";

export const metadata: Metadata = { title: "Bill" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <InvoiceDetail id={(await params).id} own />;
}
