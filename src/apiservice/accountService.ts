import { get, post } from "@/src/lib/api";
import type { Account, AccountAccess, NewAccount } from "@/src/types/auth.types";
import type { ListParams, Page } from "@/src/types/common.types";

type Filters = { search?: string; role?: string; active?: string };

export const accountService = {
  list: (params: ListParams & Filters) => get<Page<Account>>("/accounts", params),
  /** Everyone the filters match, for the printed list. */
  all: ({ search, role, active }: Filters) => get<Account[]>("/accounts/export", { search, role, active }),
  create: (input: object) => post<NewAccount>("/accounts", input),
  /** A new setup code for someone who has not entered theirs yet. */
  invite: (id: string) => post<null>(`/accounts/${id}/invitation`),
  newPassword: (id: string) => post<AccountAccess>(`/accounts/${id}/password`),
};
