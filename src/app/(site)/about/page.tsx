import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Band, PageTop } from "@/src/app/segments/SitePageSegments/Band";
import { getDirectory, getHospital } from "@/src/lib/site";

export const metadata: Metadata = { title: "About" };

/** Written by the hospital in Settings. Empty parts are left out. */
export default async function Page() {
  const [{ name, tagline, about, mission, accreditations }, { departments, doctors }] = await Promise.all([getHospital(), getDirectory()]);
  const parts = [["Our story", about], ["Our mission", mission], ["Licences and accreditations", accreditations]].filter(([, text]) => text);
  return (
    <>
      <PageTop title={`About ${name}`} text={tagline} />
      <Band>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,2fr)_1fr]">
          <div className="max-w-2xl space-y-10">
            {parts.map(([title, text]) => (
              <section key={title}>
                <h2 className="mb-3 text-2xl font-bold tracking-tight">{title}</h2>
                <p className="text-[1rem] leading-relaxed whitespace-pre-line">{text}</p>
              </section>
            ))}
            {!parts.length && <p className="text-[1rem]">The hospital will write about itself here soon.</p>}
          </div>
          <aside className="h-fit rounded-3xl bg-secondary p-6">
            <p className="text-lg font-semibold">
              {doctors.length} {doctors.length === 1 ? "doctor" : "doctors"} in {departments.length} {departments.length === 1 ? "department" : "departments"}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/doctors" className={buttonVariants()}>Meet the doctors</Link>
              <Link href="/patient-rights" className={buttonVariants({ variant: "outline" })}>Your rights</Link>
            </div>
          </aside>
        </div>
      </Band>
    </>
  );
}
