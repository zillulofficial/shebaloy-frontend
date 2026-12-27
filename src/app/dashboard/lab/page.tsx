import type { Metadata } from "next";
import { LabOrders } from "@/src/app/segments/LabPageSegments/LabOrders";

export const metadata: Metadata = { title: "Laboratory" };

export default function Page() {
  return <LabOrders />;
}
