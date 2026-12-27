import type { Metadata } from "next";
import { ConsultationPage } from "@/src/app/segments/ConsultationPageSegments/ConsultationPage";

export const metadata: Metadata = { title: "Consultation" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <ConsultationPage id={(await params).id} />;
}
