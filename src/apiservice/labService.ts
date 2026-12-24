import { get, patch, post, put } from "@/src/lib/api";
import type { LabFlag, LabOrder, LabTest } from "@/src/types/care.types";
import type { ListParams, Page } from "@/src/types/common.types";

export const labService = {
  tests: () => get<LabTest[]>("/lab/tests"),
  createTest: (input: object) => post<LabTest>("/lab/tests", input),
  updateTest: (id: string, input: object) => patch<LabTest>(`/lab/tests/${id}`, input),
  orders: (params: ListParams & { status?: string }) => get<Page<LabOrder>>("/lab/orders", params),
  order: (input: { appointmentId: string; testIds: string[]; instructions?: string }) => post<LabOrder>("/lab/orders", input),
  collect: (id: string) => post<LabOrder>(`/lab/orders/${id}/collect`),
  saveResults: (id: string, input: { results: { testId: string; value: string; flag: LabFlag }[]; remarks?: string }) => put<LabOrder>(`/lab/orders/${id}/results`, input),
  cancel: (id: string) => post<LabOrder>(`/lab/orders/${id}/cancel`),
};
