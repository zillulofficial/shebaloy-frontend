"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { appointmentService } from "@/src/apiservice/appointmentService";
import { doctorService } from "@/src/apiservice/doctorService";
import { Select } from "@/src/components/forms/Field";
import { SlotPicker } from "@/src/components/forms/SlotPicker";
import { useAction } from "@/src/hooks/useAction";
import { formatDay, formatTime, money, today } from "@/src/lib/format";
import { firstWorkingDay } from "@/src/lib/schedule";
import type { Appointment } from "@/src/types/care.types";

export function MoveAppointment({ appointment: a, onClose }: { appointment: Appointment; onClose: () => void }) {
  const { data } = useQuery({ queryKey: ["directory"], queryFn: doctorService.directory });
  const [doctorId, setDoctorId] = useState(a.doctorId._id);
  const [slot, setSlot] = useState({ date: a.date < today() ? today() : a.date, time: "" });
  const move = useAction((to: { doctorId: string; date: string; time: string }) => appointmentService.move(a._id, to), onClose);
  const doctor = data?.doctors.find((d) => d._id === doctorId);
  const newFee = doctor && doctorId !== a.doctorId._id && doctor.consultationFee !== a.fee;
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Move appointment</DialogTitle>
          <DialogDescription>
            {a.patientId.name} now has {formatDay(a.date)} at {formatTime(a.time)} with {a.doctorId.name}. Please tell the patient about the new time.
          </DialogDescription>
        </DialogHeader>
        <div className="grid min-w-0 grid-cols-1 gap-4">
          <label className="grid gap-1.5 text-sm font-medium">
            Doctor
            <Select
              value={doctorId}
              onChange={(e) => {
                setDoctorId(e.target.value);
                setSlot({ date: firstWorkingDay(data?.doctors.find((d) => d._id === e.target.value)?.weeklySchedule ?? []), time: "" });
              }}
              options={(data?.doctors ?? []).map((d) => ({ value: d._id, label: `${d.name}, ${d.specialization}` }))}
            />
          </label>
          {doctor && <SlotPicker doctorId={doctor._id} schedule={doctor.weeklySchedule} date={slot.date} time={slot.time} onChange={(date, time) => setSlot({ date, time })} />}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <p className="text-sm text-muted-foreground">
              {slot.time ? `${formatDay(slot.date)}, ${formatTime(slot.time)}.` : "Choose the new time."}
              {newFee && ` The fee changes from ${money(a.fee)} to ${money(doctor.consultationFee)}.`}
            </p>
            <Button disabled={!slot.time || move.isPending} onClick={() => move.mutate({ doctorId, ...slot })}>
              {move.isPending ? "Moving…" : "Move appointment"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
