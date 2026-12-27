import type { Metadata } from "next";
import { Suspense } from "react";
import { DoctorDirectory } from "@/src/app/segments/PatientPortalSegments/DoctorDirectory";

export const metadata: Metadata = { title: "Doctors" };

export default function Page() {
  return (
    <Suspense>
      <DoctorDirectory />
    </Suspense>
  );
}
