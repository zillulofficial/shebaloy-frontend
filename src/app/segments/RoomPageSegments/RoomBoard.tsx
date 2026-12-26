"use client";

import { useQuery } from "@tanstack/react-query";
import { BedDouble, Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { roomService } from "@/src/apiservice/roomService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import type { FieldConfig } from "@/src/components/forms/Field";
import { FormDialog } from "@/src/components/forms/FormDialog";
import { PatientPicker, type PickedPatient } from "@/src/components/forms/PatientPicker";
import { ConfirmDialog } from "@/src/components/shared/ConfirmDialog";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { EmptyState, QueryView } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { useAction } from "@/src/hooks/useAction";
import { formatMoment, money } from "@/src/lib/format";
import { ROOM_TYPES } from "@/src/lib/options";
import type { Admission, Room } from "@/src/types/office.types";

const fields: FieldConfig[] = [
  { name: "roomNo", label: "Room number", required: true },
  { name: "type", label: "Type", type: "select", options: ROOM_TYPES, required: true },
  { name: "floor", label: "Floor", required: true, placeholder: "2nd" },
  { name: "beds", label: "Number of beds", type: "number", min: 1, max: 60, required: true },
  { name: "dailyRate", label: "Price per bed per day (৳)", type: "money", required: true, wide: true },
  { name: "isActive", label: "In use", type: "checkbox" },
];
const LOOK = {
  free: "bg-good-soft text-good ring-1 ring-good/25 ring-inset",
  taken: "bg-primary text-primary-foreground",
  closed: "bg-muted text-muted-foreground ring-1 ring-border ring-inset",
};
type Open = { kind: "form"; room?: Room } | { kind: "admit"; room: Room; bed: number } | { kind: "stay"; room: Room; stay: Admission };

/** A floor map, room by room, with every bed as a tile coloured by its status: tap a free one to give it, a taken one to discharge. */
export function RoomBoard() {
  const { can } = useAuth();
  const [open, setOpen] = useState<Open | null>(null);
  const [patient, setPatient] = useState<PickedPatient | null>(null);
  const query = useQuery({ queryKey: ["rooms"], queryFn: roomService.list });
  const close = () => {
    setOpen(null);
    setPatient(null);
  };
  const create = useAction(roomService.create, close);
  const update = useAction(({ id, input }: { id: string; input: object }) => roomService.update(id, input), close);
  const admit = useAction(roomService.admit, close);
  const discharge = useAction(roomService.discharge, close);
  const editing = open?.kind === "form" ? open.room : undefined;

  return (
    <>
      <PageHeader title="Rooms and beds" description="Choose a free bed to give it to a patient, or a taken bed to discharge.">
        {can("room.manage") && (
          <Button onClick={() => setOpen({ kind: "form" })}>
            <Plus /> Add room
          </Button>
        )}
      </PageHeader>
      <QueryView query={query}>
        {(rooms) =>
          rooms.length ? (
            <div className="space-y-8">
              <ul aria-label="Colours on the map" className="flex flex-wrap gap-x-6 gap-y-2">
                {[
                  { name: "Free", look: LOOK.free, count: rooms.filter((r) => r.isActive).reduce((n, r) => n + r.beds - r.occupied.length, 0) },
                  { name: "In use", look: LOOK.taken, count: rooms.reduce((n, r) => n + r.occupied.length, 0) },
                  { name: "Closed", look: LOOK.closed, count: rooms.filter((r) => !r.isActive).reduce((n, r) => n + r.beds - r.occupied.length, 0) },
                ].map((s) => (
                  <li key={s.name} className="flex items-center gap-2">
                    <span className={cn("size-4 rounded", s.look)} aria-hidden /> {s.name} <strong className="tabular-nums">{s.count}</strong>
                  </li>
                ))}
              </ul>
              {ROOM_TYPES.filter((t) => rooms.some((r) => r.type === t.value)).map((type) => (
                <section key={type.value}>
                  <h2 className="mb-3 text-xl font-semibold text-foreground">{type.label}</h2>
                  <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    {rooms
                      .filter((r) => r.type === type.value)
                      .map((room) => (
                        <li key={room._id} className="rounded-2xl bg-card p-5 shadow-card">
                          <div className="mb-4 flex items-start justify-between gap-3">
                            <div>
                              <h3 className="text-lg font-semibold tracking-normal text-foreground">Room {room.roomNo}</h3>
                              <p className="text-sm text-muted-foreground">
                                {room.floor} floor, {money(room.dailyRate)} a day, {room.beds - room.occupied.length} of {room.beds} free
                              </p>
                            </div>
                            {!room.isActive && <StatusBadge status="inactive" />}
                            {can("room.manage") && (
                              <Button variant="ghost" size="icon-sm" aria-label={`Edit room ${room.roomNo}`} onClick={() => setOpen({ kind: "form", room })}>
                                <Pencil />
                              </Button>
                            )}
                          </div>
                          <ul className="grid grid-cols-2 gap-3 rounded-xl bg-background p-3 sm:grid-cols-3">
                            {Array.from({ length: room.beds }, (_, i) => i + 1).map((bed) => {
                              const stay = room.occupied.find((a) => a.bed === bed);
                              return (
                                <li key={bed}>
                                  <button type="button" disabled={!can("room.allocate") || (!stay && !room.isActive)} onClick={() => setOpen(stay ? { kind: "stay", room, stay } : { kind: "admit", room, bed })} className={cn("flex h-full min-h-24 w-full flex-col justify-between gap-3 rounded-xl p-3 text-left transition-[background-color,color,box-shadow] duration-quick enabled:hover:shadow-raised", stay ? LOOK.taken : room.isActive ? LOOK.free : LOOK.closed)}>
                                    <BedDouble className="size-7 shrink-0 fill-current/20" aria-hidden />
                                    <span className="w-full min-w-0 leading-tight">
                                      <span className="block text-sm">Bed {bed}</span>
                                      <span className="block truncate font-semibold">{stay?.patientId.name ?? (room.isActive ? "Free" : "Closed")}</span>
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </li>
                      ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <EmptyState title="No rooms yet" text="An administrator adds rooms and their beds." />
          )
        }
      </QueryView>
      {open?.kind === "form" && <FormDialog open onClose={close} title={editing ? `Edit room ${editing.roomNo}` : "Add room"} fields={fields} initial={editing ?? { isActive: true, beds: 1 }} submitLabel={editing ? "Save changes" : "Add room"} pending={create.isPending || update.isPending} error={editing ? update.error : create.error} onSubmit={(input) => (editing ? update.mutate({ id: editing._id, input }) : create.mutate(input))} />}
      <Dialog open={open?.kind === "admit"} onOpenChange={(next) => !next && close()}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{open?.kind === "admit" && `Room ${open.room.roomNo}, bed ${open.bed}`}</DialogTitle>
            <DialogDescription>{open?.kind === "admit" && `${money(open.room.dailyRate)} a day, billed at discharge.`}</DialogDescription>
          </DialogHeader>
          <PatientPicker value={patient} onChange={setPatient} />
          <Button disabled={!patient || admit.isPending} onClick={() => open?.kind === "admit" && patient && admit.mutate({ patientId: patient._id, roomId: open.room._id, bed: open.bed })}>
            {admit.isPending ? "Saving…" : "Give this bed"}
          </Button>
        </DialogContent>
      </Dialog>
      <ConfirmDialog open={open?.kind === "stay"} onClose={close} title={open?.kind === "stay" ? `Discharge ${open.stay.patientId.name}?` : ""} text={open?.kind === "stay" ? `In room ${open.room.roomNo}, bed ${open.stay.bed}, since ${formatMoment(open.stay.admittedAt)}. The bed becomes free and the stay is ready to bill.` : ""} action="Discharge patient" pending={discharge.isPending} onConfirm={() => open?.kind === "stay" && discharge.mutate(open.stay._id)} />
    </>
  );
}
