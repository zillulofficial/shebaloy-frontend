import type { Metadata } from "next";
import { PatientList } from "@/src/app/segments/PatientPageSegments/PatientList";

export const metadata: Metadata = { title: "Patients" };

export default function Page() {
  return <PatientList />;
}
