import { get, patch, post } from "@/src/lib/api";
import type { ListParams, Page } from "@/src/types/common.types";
import type { ContactMessage } from "@/src/types/site.types";

export const messageService = {
  send: (input: { name: string; phone: string; message: string }) => post<null>("/public/messages", input),
  list: (params: ListParams & { done?: string }) => get<Page<ContactMessage>>("/messages", params),
  setDone: ({ id, isDone }: { id: string; isDone: boolean }) => patch<ContactMessage>(`/messages/${id}`, { isDone }),
};
