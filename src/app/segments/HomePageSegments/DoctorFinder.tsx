"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/src/components/forms/Field";
import { SlotPicker } from "@/src/components/forms/SlotPicker";
import { firstWorkingDay } from "@/src/lib/schedule";
import { formatDay, formatTime, money } from "@/src/lib/format";
import type { Directory } from "@/src/types/people.types";

/** The hero of the public page is the booking itself: department, doctor, then a real free time. */
export function DoctorFinder({ directory }: { directory: Directory }) {
  const router = useRouter();
  const [departmentId, setDepartment] = useState("");
  const [doctorId, setDoctor] = useState(directory.doctors[0]?._id ?? "");
  const doctors = directory.doctors.filter((d) => !departmentId || d.departmentId === departmentId);
  const doctor = doctors.find((d) => d._id === doctorId) ?? doctors[0];
  const [slot, setSlot] = useState({ doctorId: "", date: "", time: "" });
  const picked = doctor && slot.doctorId === doctor._id ? slot : { doctorId: doctor?._id ?? "", date: firstWorkingDay(doctor?.weeklySchedule ?? []), time: "" };

  return (
    <div className="min-w-0 rounded-2xl bg-card p-5 text-foreground shadow-2xl shadow-deep/40 sm:p-6">
      <h2 className="mb-4 text-xl font-semibold text-deep">Find a free time</h2>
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
