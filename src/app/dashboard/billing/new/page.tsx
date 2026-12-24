import type { Metadata } from "next";
import { CreateInvoice } from "@/src/app/segments/BillingPageSegments/CreateInvoice";

export const metadata: Metadata = { title: "New bill" };

export default function Page() {
  return <CreateInvoice />;
}
