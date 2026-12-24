import type { Metadata } from "next";
import { Band, PageTop } from "@/src/app/segments/SitePageSegments/Band";
import { ContactFacts } from "@/src/app/segments/SitePageSegments/ContactFacts";
import { ContactForm } from "@/src/app/segments/SitePageSegments/ContactForm";
import { getHospital } from "@/src/lib/site";

export const metadata: Metadata = { title: "Contact" };

export default async function Page() {
  const hospital = await getHospital();
  return (
    <>
      <PageTop title="Contact" text="In an emergency, call. Don't write." />
      <Band>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <ContactFacts hospital={hospital} />
          <div className="rounded-3xl border p-6 shadow-card">
            <h2 className="mb-4 text-xl font-semibold">Write to us</h2>
            <ContactForm />
          </div>
        </div>
      </Band>
    </>
  );
}
