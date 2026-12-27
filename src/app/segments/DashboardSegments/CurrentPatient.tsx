"use client";

import { useQuery } from "@tanstack/react-query";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { patientService } from "@/src/apiservice/patientService";
import { AppointmentActions } from "@/src/app/segments/AppointmentPageSegments/AppointmentActions";
import { age, formatTime } from "@/src/lib/format";
import type { Appointment } from "@/src/types/care.types";

/** Allergies are always on the card. "None" is said only when the record itself is here and says so. */
function Allergies({ patientId }: { patientId: string }) {
  const { data, isPending, refetch } = useQuery({ queryKey: ["patients", patientId], queryFn: () => patientService.get(patientId) });
  if (isPending) return <p className="rounded-xl bg-white/10 px-4 py-3">Checking allergies…</p>;
  if (!data) {
    return (
      <p role="alert" className="flex flex-wrap items-center gap-x-3 rounded-xl bg-bad-soft px-4 py-3 font-semibold text-destructive">
        Allergies did not load. Ask the patient.
        <button type="button" onClick={() => void refetch()} className="underline">Try again</button>
      </p>
    );
  }
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {data.allergies ? (
        <p className="flex items-start gap-3 rounded-xl bg-bad-soft px-4 py-3 text-destructive">
          <ShieldAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span className="min-w-0 break-words"><span className="block text-sm">Allergies</span><strong className="text-base">{data.allergies}</strong></span>
        </p>
      ) : (
        <p className="flex items-start gap-3 rounded-xl bg-white/10 px-4 py-3">
          <ShieldCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
          <span><span className="block text-sm">Allergies</span><strong className="text-base">None recorded</strong></span>
        </p>
      )}
      {data.conditions && (
        <p className="rounded-xl bg-white/10 px-4 py-3 break-words"><span className="block text-sm">Long-term conditions</span><strong className="text-base">{data.conditions}</strong></p>
      )}
    </div>
  );
}

/** The patient with the doctor now, or the next one to call. */
export function CurrentPatient({ appointment: a }: { appointment?: Appointment }) {
  return (
    <section aria-live="polite" className="rounded-3xl bg-[radial-gradient(70%_120%_at_100%_0,rgb(20_163_168/.55),transparent),linear-gradient(135deg,var(--ink),var(--deep))] p-5 text-white shadow-raised sm:p-8">
      {a ? (
        <div className="grid gap-6">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div key={a._id} className="staff-in flex min-w-0 items-center gap-5 sm:gap-6">
              <p className="grid size-24 shrink-0 place-content-center rounded-2xl bg-white text-center text-deep sm:size-28">
                <span className="text-sm">Queue</span>
                <span className="font-display text-5xl leading-none font-extrabold tabular-nums">{a.token}</span>
              </p>
              <div className="min-w-0">
                <p className="font-medium text-white/90">{a.status === "in_consultation" ? "With you now" : "Next patient"}</p>
                <h2 className="text-2xl font-extrabold break-words sm:text-3xl">{a.patientId.name}</h2>
                <p className="mt-1 text-white/90">
                  {age(a.patientId.dateOfBirth)}, {a.patientId.gender}. {formatTime(a.time)}
                  {a.reason && `. ${a.reason}`}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-foreground">
              <Link href={`/dashboard/patients/${a.patientId._id}`} className={buttonVariants({ size: "sm", variant: "outline" })}>
                Medical history
              </Link>
              <AppointmentActions appointment={a} onDark />
            </div>
          </div>
          <Allergies key={a.patientId._id} patientId={a.patientId._id} />
        </div>
      ) : (
        <>
          <h2 className="text-2xl font-extrabold">Nobody is waiting right now</h2>
          <p className="mt-1 text-white/90">Patients appear here as soon as reception checks them in.</p>
        </>
      )}
    </section>
  );
}
