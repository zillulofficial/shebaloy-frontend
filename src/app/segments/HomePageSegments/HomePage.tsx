import { CalendarPlus, ChevronDown, Phone } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Band } from "@/src/app/segments/SitePageSegments/Band";
import { ContactFacts } from "@/src/app/segments/SitePageSegments/ContactFacts";
import { DepartmentGrid } from "@/src/app/segments/SitePageSegments/DepartmentGrid";
import { DoctorCard } from "@/src/app/segments/SitePageSegments/DoctorCard";
import { FacilityGrid } from "@/src/app/segments/SitePageSegments/FacilityGrid";
import { FAQ } from "@/src/content/faq";
import { telLink } from "@/src/lib/contact";
import { getDirectory, getHospital } from "@/src/lib/site";
import { CareIllustration } from "./CareIllustration";
import { QuickSearch } from "./QuickSearch";

const STEPS = [
  ["Choose a doctor and a time", "You only see times that are really free."],
  ["The desk confirms it", "You see the answer in your account."],
  ["Come and check in", "Give your name at reception and get your queue number."],
];

export async function HomePage() {
  const [hospital, directory] = await Promise.all([getHospital(), getDirectory()]);
  const { emergencyPhone } = hospital;
  return (
    <>
      <section className="bg-deep text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 pt-12 pb-24 sm:px-8 lg:grid-cols-2 lg:pt-16 lg:pb-32">
          <div>
            <h1 className="text-4xl leading-tight font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl lg:leading-[1.08]">See the right doctor without the long wait.</h1>
            <p className="mt-5 max-w-lg text-lg text-white/85">Pick a free time, come when it is your turn, and keep every prescription and report in one place.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/book" className={buttonVariants({ variant: "secondary", size: "lg" })}>
                <CalendarPlus /> Book an appointment
              </Link>
              {emergencyPhone && (
                <a href={telLink(emergencyPhone)} className={buttonVariants({ variant: "outline", size: "lg", className: "border-white/50 bg-transparent text-white hover:bg-white/10 hover:text-white" })}>
                  <Phone /> Emergency: {emergencyPhone}
                </a>
              )}
            </div>
          </div>
          <CareIllustration className="mx-auto hidden w-full max-w-xl md:block" />
        </div>
      </section>
      <div className="relative mx-auto -mt-12 w-full max-w-5xl px-4 sm:px-8">
        <QuickSearch directory={directory} />
      </div>

      <Band title="Departments" text="Not sure which one you need? Start with Medicine, or ask at the desk.">
        <DepartmentGrid departments={directory.departments} />
      </Band>
      {directory.doctors.length > 0 && (
        <Band tinted title="Meet our doctors" action={<Link href="/doctors" className={buttonVariants({ variant: "outline" })}>All {directory.doctors.length} doctors</Link>}>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {directory.doctors.slice(0, 3).map((d) => (
              <li key={d._id}>
                <DoctorCard doctor={d} department={directory.departments.find((x) => x._id === d.departmentId)?.name} />
              </li>
            ))}
          </ul>
        </Band>
      )}
      <Band title="How booking works">
        <ol className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="border-t-2 border-primary pt-5">
              <h3 className="text-xl font-semibold">
                {i + 1}. {title}
              </h3>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </Band>
      {hospital.facilities.length > 0 && (
        <Band tinted title="What you find here">
          <FacilityGrid facilities={hospital.facilities} />
        </Band>
      )}
      <Band title="Questions people ask">
        <div className="max-w-3xl divide-y border-y">
          {FAQ.map(([question, answer]) => (
            <details key={question} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown className="size-5 shrink-0 text-primary transition-transform group-open:rotate-180" aria-hidden />
              </summary>
              <p className="pb-5 text-[1rem] text-muted-foreground">{answer}</p>
            </details>
          ))}
        </div>
      </Band>
      <Band tinted title="Visit or call us" action={<Link href="/contact" className={buttonVariants({ variant: "outline" })}>Write to us</Link>}>
        <div className="rounded-3xl bg-card p-6 shadow-card sm:p-8">
          <ContactFacts hospital={hospital} />
        </div>
      </Band>
    </>
  );
}
