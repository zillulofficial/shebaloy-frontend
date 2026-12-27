import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { formatDay, formatTime } from "@/src/lib/format";
import type { Appointment } from "@/src/types/care.types";

const ticket = "relative overflow-hidden rounded-3xl bg-linear-to-br from-ink via-deep to-primary text-white shadow-raised";

/** The next visit as a paper ticket. The queue number is on the part you would tear off. */
export function VisitTicket({ visit }: { visit?: Appointment }) {
  if (!visit)
    return (
      <section className={`${ticket} flex flex-wrap items-center justify-between gap-6 p-6 sm:p-8`}>
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">You have no visit booked</h2>
          <p className="mt-1 text-lg text-white/85">Choose a doctor and see the free times.</p>
        </div>
        <Link href="/patient-portal/doctors" className={buttonVariants({ variant: "coral", size: "lg", round: true, className: "font-semibold" })}>
          Find a doctor
        </Link>
      </section>
    );
  return (
    <section className={`${ticket} grid md:grid-cols-[1fr_16rem]`}>
      <div className="p-6 sm:p-8">
        <p className="text-white/85">Your next visit</p>
        <h2 className="mt-1 text-3xl font-extrabold sm:text-4xl">{formatDay(visit.date)}</h2>
        <p className="font-display text-2xl font-bold tabular-nums">{formatTime(visit.time)}</p>
        <p className="mt-4 mb-4 text-lg text-white/90">
          {visit.doctorId.name}, {visit.departmentId.name}
          {visit.doctorId.chamber && `, ${visit.doctorId.chamber}`}
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex rounded-full bg-white">
            <StatusBadge status={visit.status} />
          </span>
          <Link href="/patient-portal/appointments" className="font-semibold underline underline-offset-4">
            See your appointments
          </Link>
        </div>
      </div>
      <div className="relative grid place-content-center border-white/40 p-6 text-center max-md:border-t-2 max-md:border-dashed md:border-l-2 md:border-dashed">
        <span aria-hidden className="absolute -top-4 -left-4 size-8 rounded-full bg-background" />
        <span aria-hidden className="absolute size-8 rounded-full bg-background max-md:-top-4 max-md:-right-4 md:-bottom-4 md:-left-4" />
        {visit.token ? (
          <>
            <span>Queue number</span>
            {/* The key makes a new number roll in when the desk gives or changes it */}
            <span key={visit.token} className="rise-in font-display text-8xl leading-none font-extrabold tabular-nums">
              {visit.token}
            </span>
          </>
        ) : (
          <p className="max-w-[20ch] text-white/90">Give your name at the front desk to get your queue number.</p>
        )}
      </div>
    </section>
  );
}
