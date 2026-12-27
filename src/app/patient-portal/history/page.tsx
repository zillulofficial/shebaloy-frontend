import type { Metadata } from "next";
import { MyHistory } from "@/src/app/segments/PatientPortalSegments/MyRecords";

export const metadata: Metadata = { title: "Medical history" };

export default function Page() {
  return <MyHistory />;
}
