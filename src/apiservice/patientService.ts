import { get, patch, post, remove } from "@/src/lib/api";
import type { MedicalRecord } from "@/src/types/care.types";
import type { Access, ListParams, Page } from "@/src/types/common.types";
import type { Patient } from "@/src/types/people.types";

export const patientService = {
  list: (params: ListParams & { archived?: string }) => get<Page<Patient>>("/patients", params),
  get: (id: string) => get<Patient>(`/patients/${id}`),
  create: (input: object) => post<{ patient: Patient } & Access>("/patients", input),
  update: (id: string, input: object) => patch<Patient>(`/patients/${id}`, input),
  archive: (id: string) => remove<Patient>(`/patients/${id}`),
  restore: (id: string) => post<Patient>(`/patients/${id}/restore`),
  giveLogin: (id: string) => post<Access>(`/patients/${id}/login`),
  record: (id: string) => get<MedicalRecord>(`/patients/${id}/record`),
  me: () => get<Patient>("/patients/me"),
  updateMe: (input: object) => patch<Patient>("/patients/me", input),
  myRecord: () => get<MedicalRecord>("/patients/me/record"),
};
