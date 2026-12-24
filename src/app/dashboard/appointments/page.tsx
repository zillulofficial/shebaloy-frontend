import type { Metadata } from "next";
import { AppointmentList } from "@/src/app/segments/AppointmentPageSegments/AppointmentList";

export const metadata: Metadata = { title: "Appointments" };

export default function Page() {
  return <AppointmentList />;
}
