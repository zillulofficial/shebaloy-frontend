import { get, patch, post, put, remove } from "@/src/lib/api";
import type { Slots } from "@/src/types/care.types";
import type { Access, ListParams, Page } from "@/src/types/common.types";
import type { Directory, Doctor, Shift } from "@/src/types/people.types";

export const doctorService = {
  directory: () => get<Directory>("/public/directory"),
  list: (params: ListParams & { departmentId?: string; active?: string }) => get<Page<Doctor>>("/doctors", params),
  create: (input: object) => post<{ doctor: Doctor } & Access>("/doctors", input),
  update: (id: string, input: object) => patch<Doctor>(`/doctors/${id}`, input),
  deactivate: (id: string) => remove<Doctor>(`/doctors/${id}`),
  restore: (id: string) => post<Doctor>(`/doctors/${id}/restore`),
  giveLogin: (id: string) => post<Access>(`/doctors/${id}/login`),
  me: () => get<Doctor>("/doctors/me"),
  updateMe: (input: object) => patch<Doctor>("/doctors/me", input),
  /** The id "me" is the signed-in doctor. */
  savePhoto: (id: string, photo: Blob) => put<Doctor>(`/doctors/${id}/photo`, photo, { headers: { "Content-Type": "application/octet-stream" } }),
  removePhoto: (id: string) => remove<Doctor>(`/doctors/${id}/photo`),
  slots: (id: string, date: string) => get<Slots>(`/schedules/${id}/slots`, { date }),
  saveSchedule: (id: string, input: { slotMinutes: number; weeklySchedule: Shift[]; leaveDates: string[] }) => put<{ affected: number }>(`/schedules/${id}`, input),
};
