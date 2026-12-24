import { get, patch, post } from "@/src/lib/api";
import type { Admission, Room } from "@/src/types/office.types";

export const roomService = {
  list: () => get<Room[]>("/rooms"),
  create: (input: object) => post<Room>("/rooms", input),
  update: (id: string, input: object) => patch<Room>(`/rooms/${id}`, input),
  admit: (input: { patientId: string; roomId: string; bed: number; note?: string }) => post<Admission>("/rooms/admissions", input),
  discharge: (id: string) => post<Admission>(`/rooms/admissions/${id}/discharge`),
};
