import { get, post, put } from "@/src/lib/api";
import type { ConsultationInput, DiagnosisCode, Prescription, ReportFile, Visit } from "@/src/types/care.types";

export const careService = {
  visit: (appointmentId: string) => get<Visit>(`/consultations/${appointmentId}`),
  saveVisit: (appointmentId: string, input: ConsultationInput) => put<Visit>(`/consultations/${appointmentId}`, input),
  diagnosisCodes: (search: string) => get<DiagnosisCode[]>("/consultations/icd10", { search }),
  prescription: (id: string) => get<Prescription>(`/prescriptions/${id}`),
  uploadReport: (patientId: string, title: string, file: File, onProgress?: (share: number) => void) => post<ReportFile>("/documents", file, { params: { patientId, title }, headers: { "Content-Type": "application/octet-stream" }, onUploadProgress: ({ progress }) => onProgress?.(progress ?? 0) }),
  reportUrl: (id: string) => `/api/v1/documents/${id}`,
};
