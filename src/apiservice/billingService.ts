import { get, post } from "@/src/lib/api";
import type { ListParams, Page } from "@/src/types/common.types";
import type { Charge, Invoice, InvoiceInput, PaymentMethod } from "@/src/types/office.types";

export const billingService = {
  list: (params: ListParams & { status?: string; patientId?: string }) => get<Page<Invoice>>("/billing", params),
  get: (id: string) => get<Invoice>(`/billing/${id}`),
  charges: (patientId: string) => get<Charge[]>(`/billing/charges/${patientId}`),
  create: (input: InvoiceInput) => post<Invoice>("/billing", input),
  pay: (id: string, input: { amount: number; method: PaymentMethod; reference?: string }) => post<Invoice>(`/billing/${id}/payments`, input),
  refund: (id: string, input: { amount: number; method: PaymentMethod; reason: string }) => post<Invoice>(`/billing/${id}/refunds`, input),
  void: (id: string, reason: string) => post<Invoice>(`/billing/${id}/void`, { reason }),
  mine: () => get<Page<Invoice>>("/billing/me"),
  getMine: (id: string) => get<Invoice>(`/billing/me/${id}`),
};
