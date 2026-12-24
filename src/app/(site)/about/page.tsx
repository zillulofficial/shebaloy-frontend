import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Band, PageTop } from "@/src/app/segments/SitePageSegments/Band";
import { CareLine } from "@/src/components/motion/CareLine";
import { getDirectory, getHospital } from "@/src/lib/site";

export const metadata: Metadata = { title: "About" };

/** Written by the hospital in Settings. Empty parts are left out. */
export default async function Page() {
  const [{ name, tagline, about, mission, accreditations }, { departments, doctors }] = await Promise.all([getHospital(), getDirectory()]);
  const parts = [["Our story", about], ["Licences and accreditations", accreditations]].filter(([, text]) => text);
  return (
    <>
      <PageTop title={`About ${name}`} text={tagline} />
      {mission && (
        <Band>
          <p className="max-w-[24ch] font-display text-section font-extrabold tracking-tight whitespace-pre-line text-ink">{mission}</p>
          <CareLine shape="pulse" onScroll className="mt-10 h-14 w-70" />
        </Band>
      )}
      {parts.map(([title, text], i) => (
        <Band key={title} split tinted={i % 2 === 0 && Boolean(mission)} title={title}>
          <p className="max-w-[60ch] text-lg leading-relaxed whitespace-pre-line">{text}</p>
        </Band>
      ))}
      {!parts.length && !mission && (
        <Band>
          <p className="text-lg">The hospital will write about itself here soon.</p>
        </Band>
      )}
      <Band>
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-3xl bg-peach p-8 sm:p-12">
          <p className="max-w-[20ch] font-display text-3xl font-extrabold tracking-tight text-ink">
            {doctors.length} {doctors.length === 1 ? "doctor" : "doctors"} in {departments.length} {departments.length === 1 ? "department" : "departments"}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/doctors" className={buttonVariants({ size: "lg", round: true })}>Meet the doctors</Link>
            <Link href="/patient-rights" className={buttonVariants({ variant: "outline", size: "lg", round: true })}>Your rights</Link>
          </div>
        </div>
      </Band>
    </>
  );
}
