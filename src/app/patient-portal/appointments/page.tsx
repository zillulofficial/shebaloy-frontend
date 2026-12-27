import type { Metadata } from "next";
import { MyAppointments } from "@/src/app/segments/PatientPortalSegments/MyAppointments";

export const metadata: Metadata = { title: "Appointments" };

export default function Page() {
  return <MyAppointments />;
}
