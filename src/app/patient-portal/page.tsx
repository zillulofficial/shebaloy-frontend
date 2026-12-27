import type { Metadata } from "next";
import { PortalHome } from "@/src/app/segments/PatientPortalSegments/PortalHome";

export const metadata: Metadata = { title: "Home" };

export default function Page() {
  return <PortalHome />;
}
