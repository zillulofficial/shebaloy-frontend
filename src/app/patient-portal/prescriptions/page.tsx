import type { Metadata } from "next";
import { MyPrescriptions } from "@/src/app/segments/PatientPortalSegments/MyRecords";

export const metadata: Metadata = { title: "Prescriptions" };

export default function Page() {
  return <MyPrescriptions />;
}
