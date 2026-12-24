import { CalendarPlus, Phone } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Band } from "@/src/app/segments/SitePageSegments/Band";
import { DepartmentGrid } from "@/src/app/segments/SitePageSegments/DepartmentGrid";
import { DoctorCard } from "@/src/app/segments/SitePageSegments/DoctorCard";
import { CareLine } from "@/src/components/motion/CareLine";
import { PauseMotion } from "@/src/components/motion/PauseMotion";
import { telLink } from "@/src/lib/contact";
import { departmentColor } from "@/src/lib/departmentIcons";
import { getDirectory, getHospital } from "@/src/lib/site";
import { BookingStory } from "./BookingStory";
import { FacilityStrip } from "./FacilityStrip";
import { HeroCards } from "./HeroCards";
import { HeroScene } from "./HeroScene";
import { Questions } from "./Questions";
import { QuickSearch } from "./QuickSearch";

export async function HomePage() {
  const [hospital, directory] = await Promise.all([getHospital(), getDirectory()]);
  const { emergencyPhone, facilities } = hospital;
  const { departments, doctors } = directory;
  return (
    <>
      {/* The title and buttons are there from the first frame. Only the scene around them moves. */}
      <section data-scene className="relative isolate overflow-hidden bg-ink text-white lg:min-h-[min(860px,100svh)] lg:bg-deep">
        <HeroScene className="h-110 lg:h-full" />
        <div className="mx-auto max-w-7xl px-4 pt-32 pb-88 sm:px-8 lg:pt-36 lg:pb-72">
          <h1 className="max-w-[12ch] text-hero font-extrabold">
            See the{" "}
            <span className="relative whitespace-nowrap">
              right doctor
              <CareLine className="absolute -bottom-[0.16em] left-0 h-[0.24em] w-full [--draw-wait:500ms]" />
            </span>{" "}
            without the long wait.
          </h1>
          <p className="mt-6 max-w-[44ch] text-lg text-white/90">Pick a free time, come when it is your turn, and keep every prescription and report in one place.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/book" className={buttonVariants({ variant: "coral", size: "lg", round: true, className: "font-semibold" })}>
              <CalendarPlus /> Book an appointment
            </Link>
            {emergencyPhone && (
              <a href={telLink(emergencyPhone)} className={buttonVariants({ variant: "glass", size: "lg", round: true })}>
                <Phone /> Emergency: {emergencyPhone}
              </a>
            )}
          </div>
        </div>
        <HeroCards doctors={doctors} />
        <PauseMotion className="absolute bottom-20 left-4 lg:right-6 lg:left-auto" />
      </section>
      <div className="relative mx-auto -mt-14 w-full max-w-7xl px-4 sm:px-8">
        <QuickSearch directory={directory} />
      </div>

      <Band title="Care for every part of you" text="Not sure which one you need? Start with Medicine, or ask at the desk.">
        <DepartmentGrid departments={departments} />
      </Band>
      {doctors.length > 0 && (
        <Band
          tinted
          title="Meet the people who will treat you"
          action={
            <Link href="/doctors" className={buttonVariants({ variant: "outline", size: "lg", round: true })}>
              All {doctors.length} doctors
            </Link>
          }
        >
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {doctors.slice(0, 4).map((d) => {
              const department = departments.find((x) => x._id === d.departmentId);
              return (
                <li key={d._id}>
                  <DoctorCard doctor={d} department={department?.name} tint={departmentColor(department?.icon)} />
                </li>
              );
            })}
          </ul>
        </Band>
      )}
      <Band title="Booked in three steps">
        <BookingStory />
      </Band>
      {facilities.length > 0 && <FacilityStrip facilities={facilities} />}
      <Band split title="Questions people ask" text="Something else? Write to us on the contact page.">
        <Questions />
      </Band>
    </>
  );
}
