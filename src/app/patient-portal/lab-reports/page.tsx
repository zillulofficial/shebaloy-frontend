import type { Metadata } from "next";
import { MyLabReports } from "@/src/app/segments/PatientPortalSegments/MyRecords";

export const metadata: Metadata = { title: "Lab reports" };

export default function Page() {
  return <MyLabReports />;
}
