"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SlotPicker } from "@/src/components/forms/SlotPicker";
import { Avatar } from "@/src/components/shared/Avatar";
import { departmentColor, departmentIcon } from "@/src/lib/departmentIcons";
import { formatDay, formatTime, initials, money } from "@/src/lib/format";
import { doctorPhoto } from "@/src/lib/photo";
import { firstWorkingDay, workingDays } from "@/src/lib/schedule";
import type { Directory, PublicDoctor } from "@/src/types/people.types";

const STEPS = ["Department", "Doctor", "Time", "Confirm"];
const QUESTIONS = ["Which department do you need?", "Which doctor would you like to see?", "When can you come?"];
const choice = "flex w-full items-center gap-4 rounded-2xl bg-card p-4 text-left shadow-card transition-[translate,box-shadow] duration-quick ease-enter hover:-translate-y-0.5 hover:shadow-raised";

/** The care line as a progress line: it has reached the step you are at. */
function Progress({ at }: { at: number }) {
  return (
    <div className="mb-10">
      <svg viewBox="0 0 900 60" preserveAspectRatio="none" className="h-10 w-full overflow-visible" fill="none" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {["stroke-border", "stroke-coral"].map((color, i) => (
          <path key={color} pathLength={1} strokeDasharray="1 1.1" style={{ strokeDashoffset: i ? 1.05 - (at + 0.5) / STEPS.length : 0 }} className={cn(color, "transition-[stroke-dashoffset] duration-enter ease-enter")} d="M0 34h200l10-7 8 7h8l9-28 14 50 10-26 6 4h635" />
        ))}
      </svg>
      <ol className="grid grid-cols-4 text-sm">
        {STEPS.map((name, i) => (
          <li key={name} aria-current={i === at ? "step" : undefined} className={cn("text-center", i <= at ? "font-semibold text-ink" : "text-muted-foreground")}>
            {name}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** One question at a time: department, doctor, then a real free time. The patient portal finishes the booking after sign-in. */
export function BookingSteps({ directory: { departments, doctors }, start }: { directory: Directory; start: { doctorId: string; departmentCode: string } }) {
  const router = useRouter();
  const [doctor, setDoctor] = useState<PublicDoctor | undefined>(doctors.find((d) => d._id === start.doctorId));
  const [departmentId, setDepartment] = useState(doctor?.departmentId ?? departments.find((d) => d.code.toLowerCase() === start.departmentCode.toLowerCase())?._id ?? "");
  const [step, setStep] = useState(doctor ? 2 : departmentId ? 1 : 0);
  const [slot, setSlot] = useState({ date: doctor ? firstWorkingDay(doctor.weeklySchedule) : "", time: "" });
  const [first] = useState(step);
  const question = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const send = useRef<HTMLButtonElement>(null);
  // The next question takes the focus, so a keyboard or screen reader goes on from there
  useEffect(() => {
    if (moved.current) question.current?.focus();
    moved.current = false;
  }, [step]);
  // On a small screen the button is below the times, so a chosen time brings it into view
  useEffect(() => {
    if (slot.time) send.current?.scrollIntoView({ block: "nearest" });
  }, [slot.time]);
  const go = (to: number) => {
    moved.current = true;
    setStep(to);
  };

  const pickDepartment = (id: string) => {
    if (id && doctor && doctor.departmentId !== id) setDoctor(undefined);
    setDepartment(id);
    go(1);
  };
  const pickDoctor = (d: PublicDoctor) => {
    if (d._id !== doctor?._id) setSlot({ date: firstWorkingDay(d.weeklySchedule), time: "" });
    setDoctor(d);
    setDepartment(d.departmentId);
    go(2);
  };
  const department = departments.find((d) => d._id === departmentId);
  const tint = departmentColor(department?.icon);
  const ready = Boolean(doctor && slot.time);
  const facts: { name: string; value?: string; step: number }[] = [
    { name: "Department", value: department?.name, step: 0 },
    { name: "Doctor", value: doctor?.name, step: 1 },
    { name: "Time", value: slot.time ? `${formatDay(slot.date)}, ${formatTime(slot.time)}` : undefined, step: 2 },
  ];

  if (!doctors.length) return <p className="text-lg text-muted-foreground">No doctor can be booked online yet. Please call the hospital.</p>;
  return (
    <>
      <Progress at={ready ? 3 : step} />
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <div>
          <h2 key={step} ref={question} tabIndex={-1} className={cn("mb-6 text-2xl font-bold text-ink outline-none sm:text-3xl", step !== first && "rise-in")}>
            {QUESTIONS[step]}
          </h2>
          {step === 0 && (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {departments
                .filter((d) => doctors.some((x) => x.departmentId === d._id))
                .map((d) => {
                  const Icon = departmentIcon(d.icon);
                  const { field, text } = departmentColor(d.icon);
                  return (
                    <li key={d._id}>
                      <button type="button" onClick={() => pickDepartment(d._id)} className={cn(choice, "h-full")}>
                        <span className="grid size-14 shrink-0 place-items-center rounded-2xl" style={{ background: field, color: text }}>
                          <Icon className="size-7" strokeWidth={1.6} aria-hidden />
                        </span>
                        <span>
                          <span className="block font-display text-lg font-bold text-ink">{d.name}</span>
                          <span className="block text-muted-foreground">{d.description}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              <li className="sm:col-span-2">
                <button type="button" onClick={() => pickDepartment("")} className="rounded-lg py-2 font-semibold text-primary hover:underline">
                  I know the doctor, show all of them
                </button>
              </li>
            </ul>
          )}
          {step === 1 && (
            <ul className="grid gap-3">
              {doctors
                .filter((d) => !departmentId || d.departmentId === departmentId)
                .map((d) => (
                  <li key={d._id}>
                    <button type="button" onClick={() => pickDoctor(d)} className={choice}>
                      <Avatar name={d.name} photo={doctorPhoto(d)} className="size-16 rounded-2xl text-xl" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-lg font-bold text-ink">{d.name}</span>
                        <span className="block text-muted-foreground">{d.specialization}</span>
                        <span className="block text-sm text-muted-foreground">Usually here on {workingDays(d.weeklySchedule)}</span>
                      </span>
                      <span className="font-display font-bold text-ink tabular-nums">{money(d.consultationFee)}</span>
                    </button>
                  </li>
                ))}
            </ul>
          )}
          {step === 2 && doctor && <SlotPicker doctorId={doctor._id} schedule={doctor.weeklySchedule} date={slot.date} time={slot.time} onChange={(date, time) => setSlot({ date, time })} />}
        </div>

        <aside aria-label="Your visit" className="overflow-hidden rounded-3xl bg-card shadow-raised lg:sticky lg:top-28">
          {doctor && (
            <ViewTransition name={`doctor-${doctor._id}`} share="morph" default="none">
              <div className="grid h-24 place-items-center overflow-hidden" style={{ background: tint.field, color: tint.text }}>
                {doctorPhoto(doctor) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={doctorPhoto(doctor)} alt="" className="size-full object-cover object-[50%_20%]" />
                ) : (
                  <span aria-hidden className="font-display text-5xl font-extrabold tracking-tight">{initials(doctor.name)}</span>
                )}
              </div>
            </ViewTransition>
          )}
          <div className="p-6">
            <h2 className="text-xl font-bold text-ink">Your visit</h2>
            <dl className="mt-3 divide-y">
              {facts.map(({ name, value, step: of }) => (
                <div key={name} className="py-3">
                  <dt className="text-sm text-muted-foreground">{name}</dt>
                  <dd className="flex items-start justify-between gap-3">
                    <span key={value} className={cn(value ? "rise-in font-semibold text-ink" : "text-muted-foreground")}>{value ?? "Not chosen yet"}</span>
                    {value && of !== step && (
                      <button type="button" aria-label={`Change the ${name.toLowerCase()}`} onClick={() => go(of)} className="rounded-lg py-0.5 text-sm font-semibold text-primary hover:underline">
                        Change
                      </button>
                    )}
                  </dd>
                </div>
              ))}
              {doctor && (
                <div className="py-3">
                  <dt className="text-sm text-muted-foreground">Consultation fee, paid at the hospital</dt>
                  <dd className="font-display text-xl font-bold text-ink tabular-nums">{money(doctor.consultationFee)}</dd>
                </div>
              )}
            </dl>
            <Button ref={send} variant="coral" size="lg" round className="mt-3 w-full scroll-mb-28 font-semibold sm:scroll-mb-8" disabled={!ready} onClick={() => router.push(`/patient-portal/doctors?${new URLSearchParams({ doctor: doctor!._id, date: slot.date, time: slot.time })}`)}>
              Book this time
            </Button>
            <p className="mt-3 text-sm text-muted-foreground">Next you sign in, or create an account with your mobile number. Then you send the booking, and the front desk confirms it.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
