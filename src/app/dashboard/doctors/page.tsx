import type { Metadata } from "next";
import { DoctorList } from "@/src/app/segments/DoctorPageSegments/DoctorList";

export const metadata: Metadata = { title: "Doctors" };

export default function Page() {
  return <DoctorList />;
}
