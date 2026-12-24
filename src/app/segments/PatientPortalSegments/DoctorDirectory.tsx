"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { doctorPhoto } from "@/src/lib/photo";
import { cn } from "@/lib/utils";
import { appointmentService } from "@/src/apiservice/appointmentService";
import { doctorService } from "@/src/apiservice/doctorService";
import { SlotPicker } from "@/src/components/forms/SlotPicker";
import { Avatar } from "@/src/components/shared/Avatar";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { EmptyState, QueryView } from "@/src/components/shared/States";
import { useAction } from "@/src/hooks/useAction";
import { formatDay, formatTime, money, today } from "@/src/lib/format";
import { firstWorkingDay, workingDays } from "@/src/lib/schedule";
import type { PublicDoctor } from "@/src/types/people.types";

function BookDoctor({ doctor, start, onClose }: { doctor: PublicDoctor; start?: { date: string; time: string }; onClose: () => void }) {
  const router = useRouter();
  const [slot, setSlot] = useState(start ?? { date: firstWorkingDay(doctor.weeklySchedule), time: "" });
  const [reason, setReason] = useState("");
  const book = useAction(appointmentService.bookMine, () => router.push("/patient-portal/appointments"));
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{doctor.name}</DialogTitle>
          <DialogDescription>{doctor.specialization}. Consultation fee {money(doctor.consultationFee)}, paid at the hospital.</DialogDescription>
        </DialogHeader>
        <SlotPicker doctorId={doctor._id} schedule={doctor.weeklySchedule} date={slot.date} time={slot.time} onChange={(date, time) => setSlot({ date, time })} />
        <label className="grid gap-1.5 text-sm font-medium">
          <span>What is the problem? <span className="font-normal text-muted-foreground">(optional)</span></span>
          <Input maxLength={300} value={reason} onChange={(e) => setReason(e.target.value)} />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p className="font-medium">{slot.time ? `${formatDay(slot.date)}, ${formatTime(slot.time)}` : "Pick a time"}</p>
          <Button disabled={!slot.time || book.isPending} onClick={() => book.mutate({ doctorId: doctor._id, ...slot, ...(reason.trim() && { reason: reason.trim() }) })}>
            {book.isPending ? "Booking…" : "Book appointment"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function DoctorDirectory() {
  // The public page links here with the doctor and time already chosen
  const params = useSearchParams();
  const [department, setDepartment] = useState("");
  const [search, setSearch] = useState("");
  const [chosen, setChosen] = useState(params.get("doctor") ?? "");
  const query = useQuery({ queryKey: ["directory"], queryFn: doctorService.directory });
  const date = params.get("date") ?? "";
  const start = chosen === params.get("doctor") && /^\d{4}-\d\d-\d\d$/.test(date) && date >= today() ? { date, time: params.get("time") ?? "" } : undefined;
  return (
    <>
      <PageHeader title="Doctors" description="Choose a doctor to see the free times." />
      <QueryView query={query}>
        {({ departments, doctors }) => {
          const shown = doctors.filter((d) => (!department || d.departmentId === department) && `${d.name} ${d.specialization}`.toLowerCase().includes(search.trim().toLowerCase()));
          const doctor = doctors.find((d) => d._id === chosen);
          return (
            <>
              <Input type="search" aria-label="Search doctors" placeholder="Search a name or specialization" value={search} onChange={(e) => setSearch(e.target.value)} className="mb-4 max-w-md" />
              <div role="group" aria-label="Department" className="mb-6 flex flex-wrap gap-2">
                {[{ _id: "", name: "All departments" }, ...departments].map((d) => (
                  <button key={d._id} type="button" aria-pressed={department === d._id} onClick={() => setDepartment(d._id)} className={cn("h-10 rounded-full border px-4 font-medium transition-colors", department === d._id ? "border-primary bg-primary text-white" : "border-input bg-card hover:border-primary")}>
                    {d.name}
                  </button>
                ))}
              </div>
              {!shown.length && <EmptyState title="No doctor found" text="Try another department or name." />}
              <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {shown.map((d) => (
                  <li key={d._id} className="flex flex-col gap-4 rounded-2xl border bg-card shadow-card p-5">
                    <div className="flex gap-4">
                      <Avatar name={d.name} photo={doctorPhoto(d)} className="size-14 text-lg" />
                      <div className="min-w-0">
                        <h2 className="text-lg leading-tight font-semibold text-foreground">{d.name}</h2>
                        <p>
                          {d.specialization}, {departments.find((x) => x._id === d.departmentId)?.name}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {d.qualifications}. {d.experienceYears} years of experience
                        </p>
                      </div>
                    </div>
                    {d.bio && <p className="text-muted-foreground">{d.bio}</p>}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                      <p>
                        <span className="font-semibold">{money(d.consultationFee)}</span>
                        <span className="block text-sm text-muted-foreground">{workingDays(d.weeklySchedule)}</span>
                      </p>
                      <Button onClick={() => setChosen(d._id)}>See free times</Button>
                    </div>
                  </li>
                ))}
              </ul>
              {doctor && <BookDoctor key={doctor._id} doctor={doctor} start={start} onClose={() => setChosen("")} />}
            </>
          );
        }}
      </QueryView>
    </>
  );
}
