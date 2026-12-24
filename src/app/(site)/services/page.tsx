import type { Metadata } from "next";
import { Band, PageTop } from "@/src/app/segments/SitePageSegments/Band";
import { FacilityGrid } from "@/src/app/segments/SitePageSegments/FacilityGrid";
import { getHospital } from "@/src/lib/site";

export const metadata: Metadata = { title: "Services" };

export default async function Page() {
  const { facilities, name, emergencyPhone } = await getHospital();
  return (
    <>
      <PageTop title="Services and facilities" text={`What ${name} offers besides seeing a doctor.`} />
      {facilities.length ? (
        <FacilityGrid facilities={facilities} emergencyPhone={emergencyPhone} />
      ) : (
        <Band>
          <p className="text-lg text-muted-foreground">The hospital has not listed its services yet. Please call to ask.</p>
        </Band>
      )}
    </>
  );
}
