import type { Metadata } from "next";
import { MyBills } from "@/src/app/segments/PatientPortalSegments/MyBills";

export const metadata: Metadata = { title: "Bills" };

export default function Page() {
  return <MyBills />;
}
