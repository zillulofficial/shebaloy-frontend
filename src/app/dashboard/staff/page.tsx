import type { Metadata } from "next";
import { StaffList } from "@/src/app/segments/StaffPageSegments/StaffList";

export const metadata: Metadata = { title: "Staff" };

export default function Page() {
  return <StaffList />;
}
