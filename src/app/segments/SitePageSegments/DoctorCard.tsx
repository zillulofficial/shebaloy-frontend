import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Avatar } from "@/src/components/shared/Avatar";
import { money } from "@/src/lib/format";
import { doctorPhoto } from "@/src/lib/photo";
import { workingDays } from "@/src/lib/schedule";
import type { PublicDoctor } from "@/src/types/people.types";

export function DoctorCard({ doctor: d, department }: { doctor: PublicDoctor; department?: string }) {
  return (
    <article className="flex h-full flex-col rounded-3xl border bg-card p-6 shadow-card">
      <div className="flex items-center gap-4">
        <Avatar name={d.name} photo={doctorPhoto(d)} className="size-16 text-xl" />
        <div className="min-w-0">
          <h3 className="text-lg leading-tight font-semibold">{d.name}</h3>
          <p className="text-muted-foreground">{d.specialization}</p>
          {department && <p className="text-sm text-primary">{department}</p>}
        </div>
      </div>
      <p className="mt-4">{d.qualifications}</p>
      {d.experienceYears > 0 && <p className="text-muted-foreground">{d.experienceYears} years of experience</p>}
      {d.bio && <p className="mt-3 text-muted-foreground">{d.bio}</p>}
      <p className="mt-3 mb-5 text-sm text-muted-foreground">Sees patients on {workingDays(d.weeklySchedule)}</p>
      <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
        <span>
          <span className="block text-sm text-muted-foreground">Consultation fee</span>
          <span className="font-semibold tabular-nums">{money(d.consultationFee)}</span>
        </span>
        <Link href={`/book?doctor=${d._id}`} aria-label={`Book ${d.name}`} className={buttonVariants()}>
          Book
        </Link>
      </div>
    </article>
  );
}
