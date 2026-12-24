import { get, patch, post, remove } from "@/src/lib/api";
import type { Access, ListParams, Page } from "@/src/types/common.types";
import type { AuditLog } from "@/src/types/office.types";
import type { Staff } from "@/src/types/people.types";

export const staffService = {
  list: (params: ListParams & { active?: string }) => get<Page<Staff>>("/staff", params),
  create: (input: object) => post<{ staff: Staff } & Access>("/staff", input),
  update: (id: string, input: object) => patch<{ staff: Staff } & Access>(`/staff/${id}`, input),
  deactivate: (id: string) => remove<Staff>(`/staff/${id}`),
  restore: (id: string) => post<Staff>(`/staff/${id}/restore`),
  giveLogin: (id: string) => post<Access>(`/staff/${id}/login`),
  auditLogs: (params: ListParams & { module?: string }) => get<Page<AuditLog>>("/audit-logs", params),
};
