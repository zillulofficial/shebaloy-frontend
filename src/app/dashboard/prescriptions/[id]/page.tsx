import type { Metadata } from "next";
import { PrescriptionSheet } from "@/src/app/segments/PrescriptionPageSegments/PrescriptionSheet";

export const metadata: Metadata = { title: "Prescription" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <PrescriptionSheet id={(await params).id} />;
}
