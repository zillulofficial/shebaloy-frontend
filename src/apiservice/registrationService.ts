import { get, post } from "@/src/lib/api";
import type { AccountRequest } from "@/src/types/auth.types";
import type { ListParams, Page } from "@/src/types/common.types";

export const registrationService = {
  list: (params: ListParams & { status?: string }) => get<Page<AccountRequest>>("/account-requests", params),
  approve: (id: string) => post<{ codeSent: boolean }>(`/account-requests/${id}/approve`),
  reject: ({ id, reason }: { id: string; reason: string }) => post<AccountRequest>(`/account-requests/${id}/reject`, { reason }),
  sendCode: (id: string) => post<null>(`/account-requests/${id}/code`),
};
