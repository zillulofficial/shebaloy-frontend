import type { Metadata } from "next";
import { StaffProfile } from "@/src/app/segments/ProfilePageSegments/StaffProfile";

export const metadata: Metadata = { title: "Profile" };

export default function Page() {
  return <StaffProfile />;
}
