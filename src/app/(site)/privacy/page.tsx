import type { Metadata } from "next";
import { LegalPage } from "@/src/app/segments/SitePageSegments/LegalPage";
import { PRIVACY } from "@/src/content/legal";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return <LegalPage text={PRIVACY} />;
}
