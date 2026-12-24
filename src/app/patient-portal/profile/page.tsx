import type { Metadata } from "next";
import { MyProfile } from "@/src/app/segments/PatientPortalSegments/MyProfile";

export const metadata: Metadata = { title: "Profile" };

export default function Page() {
  return <MyProfile />;
}
