import { Check } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { money } from "@/src/lib/format";
import { WEEK } from "@/src/lib/options";
import { shiftText } from "@/src/lib/schedule";
import { getDirectory, getLabTests, lines } from "@/src/lib/site";
import type { Directory } from "@/src/types/people.types";
import { Band, PageTop } from "./Band";
import { DoctorCard } from "./DoctorCard";

export async function DepartmentPage({ department: d }: { department: Directory["departments"][number] }) {
  const [{ doctors: all }, labTests] = await Promise.all([getDirectory(), getLabTests()]);
  const doctors = all.filter((x) => x.departmentId === d._id);
  const services = lines(d.services);
  // A test with the same name in the price list shows its price
  const tests = lines(d.commonTests).map((name) => ({ name, price: labTests.find((t) => t.name.toLowerCase() === name.toLowerCase())?.price }));
  const days = WEEK.map(({ value, label }) => ({ label, shifts: doctors.flatMap((x) => x.weeklySchedule.filter((s) => s.day === value).map((s) => ({ doctor: x.name, text: shiftText(s) }))) })).filter((day) => day.shifts.length);
  return (
    <>
      <PageTop title={d.name} text={d.description}>
        {doctors.length > 0 && (
          <Link href={`/book?department=${d.code.toLowerCase()}`} className={buttonVariants({ size: "lg", className: "mt-6" })}>
            Book in {d.name}
          </Link>
        )}
      </PageTop>
      {(services.length > 0 || tests.length > 0) && (
        <Band>
          <div className="grid grid-cols-1 gap-12 md:grid-cols-2">
            {services.length > 0 && (
              <div>
                <h2 className="mb-4 text-2xl font-bold tracking-tight">What we do</h2>
                <ul className="space-y-2.5 text-[1rem]">
                  {services.map((s) => (
                    <li key={s} className="flex gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden /> {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {tests.length > 0 && (
              <div>
                <h2 className="mb-4 text-2xl font-bold tracking-tight">Common tests</h2>
                <ul className="divide-y border-y text-[1rem]">
                  {tests.map((t) => (
                    <li key={t.name} className="flex justify-between gap-4 py-2.5">
                      {t.name}
                      {t.price !== undefined && <span className="font-semibold tabular-nums">{money(t.price)}</span>}
                    </li>
                  ))}
                </ul>
                <Link href="/lab-tests" className="mt-3 inline-block font-semibold text-primary hover:underline">All lab prices</Link>
              </div>
            )}
          </div>
        </Band>
      )}
      <Band tinted title={doctors.length === 1 ? "Doctor" : "Doctors"}>
        {doctors.length ? (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {doctors.map((x) => (
              <li key={x._id}>
                <DoctorCard doctor={x} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No doctor is listed here yet. Please call the hospital.</p>
        )}
      </Band>
      {days.length > 0 && (
        <Band title="Timings" text="Days off can differ. The booking page shows the times that are really free.">
          <dl className="max-w-3xl divide-y border-y">
            {days.map((day) => (
              <div key={day.label} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[9rem_1fr]">
                <dt className="font-semibold">{day.label}</dt>
                <dd className="space-y-1">
                  {day.shifts.map((s) => (
                    <p key={s.doctor + s.text}>
                      {s.text}, <span className="text-muted-foreground">{s.doctor}</span>
                    </p>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </Band>
      )}
    </>
  );
}
