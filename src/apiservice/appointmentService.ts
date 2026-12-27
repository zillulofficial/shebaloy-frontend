import { get, patch, post } from "@/src/lib/api";
import type { Appointment, AppointmentStatus } from "@/src/types/care.types";
import type { ListParams, Page } from "@/src/types/common.types";

type Booking = { doctorId: string; date: string; time: string; reason?: string };

export const appointmentService = {
  list: (params: ListParams & { status?: string; doctorId?: string; patientId?: string; from?: string; to?: string }) => get<Page<Appointment>>("/appointments", params),
  book: (input: Booking & { patientId: string }) => post<Appointment>("/appointments", input),
  setStatus: (id: string, status: AppointmentStatus, reason?: string) => patch<Appointment>(`/appointments/${id}/status`, { status, reason }),
  move: (id: string, to: { doctorId: string; date: string; time: string }) => patch<Appointment>(`/appointments/${id}/move`, to),
  mine: () => get<Appointment[]>("/appointments/me"),
  bookMine: (input: Booking) => post<Appointment>("/appointments/me", input),
  cancelMine: (id: string) => patch<Appointment>(`/appointments/me/${id}/status`, { status: "cancelled" }),
};
