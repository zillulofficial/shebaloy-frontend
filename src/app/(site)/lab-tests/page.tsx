import type { Metadata } from "next";
import { Band, PageTop } from "@/src/app/segments/SitePageSegments/Band";
import { LabPrices } from "@/src/app/segments/SitePageSegments/LabPrices";
import { getLabTests } from "@/src/lib/site";

export const metadata: Metadata = { title: "Lab test prices" };

export default async function Page() {
  return (
    <>
      <PageTop title="Lab test prices" text="Your doctor tells you which tests you need. You pay at the hospital." />
      <Band>
        <LabPrices tests={await getLabTests()} />
      </Band>
    </>
  );
}
