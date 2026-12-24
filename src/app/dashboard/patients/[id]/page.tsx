import type { Metadata } from "next";
import { PatientDetail } from "@/src/app/segments/PatientPageSegments/PatientDetail";

export const metadata: Metadata = { title: "Patient" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <PatientDetail id={(await params).id} />;
}
