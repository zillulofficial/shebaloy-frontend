"use client";

import { useQuery } from "@tanstack/react-query";
import { CalendarPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { appointmentService } from "@/src/apiservice/appointmentService";
import { doctorService } from "@/src/apiservice/doctorService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { Select } from "@/src/components/forms/Field";
import { PatientPicker, type PickedPatient } from "@/src/components/forms/PatientPicker";
import { SlotPicker } from "@/src/components/forms/SlotPicker";
import { useAction } from "@/src/hooks/useAction";
import { firstWorkingDay } from "@/src/lib/schedule";
import { formatDay, formatTime, money } from "@/src/lib/format";

function BookingForm({ patient: known, onDone }: { patient?: PickedPatient; onDone: () => void }) {
  const { data } = useQuery({ queryKey: ["directory"], queryFn: doctorService.directory });
  const [patient, setPatient] = useState<PickedPatient | null>(known ?? null);
  const [doctorId, setDoctorId] = useState("");
  const [slot, setSlot] = useState({ date: "", time: "" });
  const [reason, setReason] = useState("");
  const doctor = data?.doctors.find((d) => d._id === doctorId);
  const book = useAction(appointmentService.book, onDone);

  return (
    <div className="grid min-w-0 grid-cols-1 gap-4">
      <PatientPicker value={patient} onChange={setPatient} />
      <label className="grid gap-1.5 text-sm font-medium">
        Doctor
        <Select
          value={doctorId}
          onChange={(e) => {
            setDoctorId(e.target.value);
            setSlot({ date: firstWorkingDay(data?.doctors.find((d) => d._id === e.target.value)?.weeklySchedule ?? []), time: "" });
          }}
          options={[{ value: "", label: "Choose a doctor" }, ...(data?.doctors ?? []).map((d) => ({ value: d._id, label: `${d.name}, ${d.specialization}` }))]}
        />
      </label>
      {doctor && <SlotPicker doctorId={doctor._id} schedule={doctor.weeklySchedule} date={slot.date} time={slot.time} onChange={(date, time) => setSlot({ date, time })} />}
      <label className="grid gap-1.5 text-sm font-medium">
        <span>Reason for the visit <span className="font-normal text-muted-foreground">(optional)</span></span>
        <Input value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <p className="text-sm text-muted-foreground">{doctor && slot.time ? `${formatDay(slot.date)}, ${formatTime(slot.time)}. Fee ${money(doctor.consultationFee)}` : "Choose a patient, a doctor and a time"}</p>
        <Button disabled={!patient || !doctor || !slot.time || book.isPending} onClick={() => patient && doctor && book.mutate({ patientId: patient._id, doctorId: doctor._id, ...slot, ...(reason.trim() && { reason: reason.trim() }) })}>
          {book.isPending ? "Booking…" : "Book appointment"}
        </Button>
      </div>
    </div>
  );
}

export function BookAppointmentButton({ patient }: { patient?: PickedPatient }) {
  const { can } = useAuth();
  const [open, setOpen] = useState(false);
  if (!can("appointment.book")) return null;
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <CalendarPlus /> Book appointment
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Book appointment</DialogTitle>
            <DialogDescription>Booked at the desk, so it is confirmed right away.</DialogDescription>
          </DialogHeader>
          <BookingForm patient={patient} onDone={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
