import Link from "next/link";
import { ViewTransition } from "react";
import { buttonVariants } from "@/components/ui/button";
import { initials, money } from "@/src/lib/format";
import type { FieldColor } from "@/src/lib/departmentIcons";
import { doctorPhoto } from "@/src/lib/photo";
import { workingDays } from "@/src/lib/schedule";
import type { PublicDoctor } from "@/src/types/people.types";

const PLAIN: FieldColor = { field: "#d3ece6", text: "#062e35" };

export function DoctorCard({ doctor: d, department, tint = PLAIN }: { doctor: PublicDoctor; department?: string; tint?: FieldColor }) {
  const photo = doctorPhoto(d);
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-card shadow-card transition-[translate,box-shadow] duration-move ease-enter hover:-translate-y-1.5 hover:shadow-raised">
      <ViewTransition name={`doctor-${d._id}`} share="morph" default="none">
      <div className="relative h-60 overflow-hidden" style={{ background: tint.field, color: tint.text }}>
        <div className="grid size-full place-items-center transition-transform duration-700 ease-enter group-hover:scale-105">
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" loading="lazy" className="size-full object-cover object-top" />
          ) : (
            <>
              <span className="absolute -bottom-24 size-72 rounded-full bg-white/35" />
              <span aria-hidden className="relative font-display text-8xl font-extrabold tracking-tight">{initials(d.name)}</span>
            </>
          )}
        </div>
      </div>
      </ViewTransition>
      <div className="flex flex-1 flex-col p-5.5">
        {department && <p className="text-sm font-semibold text-primary">{department}</p>}
        <h3 className="text-xl leading-tight font-bold text-ink">{d.name}</h3>
        <p className="mt-1 text-muted-foreground">{d.specialization}</p>
        <p className="mt-3">
          {d.qualifications}
          {d.experienceYears > 0 && `, ${d.experienceYears} years of experience`}
        </p>
        {d.bio && <p className="mt-2 line-clamp-3 text-muted-foreground">{d.bio}</p>}
        <p className="mt-3 mb-5 text-sm text-muted-foreground">Usually here on {workingDays(d.weeklySchedule)}</p>
        <div className="mt-auto flex items-end justify-between gap-3">
          <span>
            <span className="block text-sm text-muted-foreground">Consultation fee</span>
            <span className="font-display text-lg font-bold text-ink tabular-nums">{money(d.consultationFee)}</span>
          </span>
          <Link href={`/book?doctor=${d._id}`} aria-label={`Book ${d.name}`} className={buttonVariants({ round: true, className: "h-11 px-6" })}>
            Book
          </Link>
        </div>
      </div>
    </article>
  );
}
