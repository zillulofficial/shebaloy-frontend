import type { Metadata } from "next";
import { LegalPage } from "@/src/app/segments/SitePageSegments/LegalPage";
import { TERMS } from "@/src/content/legal";

export const metadata: Metadata = { title: "Terms of use" };

export default function Page() {
  return <LegalPage text={TERMS} />;
}
