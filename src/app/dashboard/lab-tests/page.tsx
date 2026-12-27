import type { Metadata } from "next";
import { LabTestList } from "@/src/app/segments/LabPageSegments/LabTestList";

export const metadata: Metadata = { title: "Lab test prices" };

export default function Page() {
  return <LabTestList />;
}
