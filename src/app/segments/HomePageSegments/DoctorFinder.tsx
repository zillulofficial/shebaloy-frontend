"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/src/components/forms/Field";
import { SlotPicker } from "@/src/components/forms/SlotPicker";
import { firstWorkingDay } from "@/src/lib/schedule";
import { formatDay, formatTime, money } from "@/src/lib/format";
import type { Directory } from "@/src/types/people.types";

/** Department, doctor, then a real free time. The patient portal finishes the booking after sign-in. */
export function DoctorFinder({ directory, start }: { directory: Directory; start: { doctorId: string; departmentCode: string } }) {
  const router = useRouter();
  const [departmentId, setDepartment] = useState(directory.departments.find((d) => d.code.toLowerCase() === start.departmentCode.toLowerCase())?._id ?? "");
  const [doctorId, setDoctor] = useState(start.doctorId);
  const doctors = directory.doctors.filter((d) => !departmentId || d.departmentId === departmentId);
  const doctor = doctors.find((d) => d._id === doctorId) ?? doctors[0];
  const [slot, setSlot] = useState({ doctorId: "", date: "", time: "" });
  const picked = doctor && slot.doctorId === doctor._id ? slot : { doctorId: doctor?._id ?? "", date: firstWorkingDay(doctor?.weeklySchedule ?? []), time: "" };

  return (
    <div className="min-w-0 rounded-3xl border bg-card p-5 shadow-card sm:p-8">
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          Department
          <Select value={departmentId} onChange={(e) => setDepartment(e.target.value)} options={[{ value: "", label: "All departments" }, ...directory.departments.map((d) => ({ value: d._id, label: d.name }))]} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Doctor
          <Select value={doctor?._id ?? ""} onChange={(e) => setDoctor(e.target.value)} options={doctors.length ? doctors.map((d) => ({ value: d._id, label: d.name })) : [{ value: "", label: "No doctor yet" }]} />
        </label>
      </div>
      {doctor && <SlotPicker doctorId={doctor._id} schedule={doctor.weeklySchedule} date={picked.date} time={picked.time} onChange={(date, time) => setSlot({ doctorId: doctor._id, date, time })} />}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="text-sm text-muted-foreground">
          {picked.time ? `${formatDay(picked.date)}, ${formatTime(picked.time)}` : "Pick a time to continue"}
          {doctor && <span className="block">Consultation fee {money(doctor.consultationFee)}</span>}
        </p>
        <Button disabled={!doctor || !picked.time} onClick={() => router.push(`/patient-portal/doctors?${new URLSearchParams({ doctor: picked.doctorId, date: picked.date, time: picked.time })}`)}>
          Book this time
        </Button>
      </div>
    </div>
  );
}
