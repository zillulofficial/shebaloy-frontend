import type { Metadata } from "next";
import { DashboardHome } from "@/src/app/segments/DashboardSegments/DashboardHome";

export const metadata: Metadata = { title: "Overview" };

export default function Page() {
  return <DashboardHome />;
}
