import type { Metadata } from "next";
import { ReportPage } from "@/src/app/segments/ReportPageSegments/ReportPage";

export const metadata: Metadata = { title: "Reports" };

export default function Page() {
  return <ReportPage />;
}
