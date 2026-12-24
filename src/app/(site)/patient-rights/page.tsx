import type { Metadata } from "next";
import { LegalPage } from "@/src/app/segments/SitePageSegments/LegalPage";
import { RIGHTS } from "@/src/content/legal";

export const metadata: Metadata = { title: "Patient rights" };

export default function Page() {
  return <LegalPage text={RIGHTS} />;
}
