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
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[3fr_2fr] lg:gap-12">
          <ContactFacts hospital={hospital} />
          <div className="rounded-3xl bg-card p-6 shadow-raised sm:p-8 lg:sticky lg:top-28">
            <h2 className="mb-5 text-2xl font-bold text-ink">Write to us</h2>
            <ContactForm />
          </div>
        </div>
      </Band>
    </>
  );
}
