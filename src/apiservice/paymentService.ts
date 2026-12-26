import { get, post } from "@/src/lib/api";
import type { ExtraPayment, Gateway, OnlinePayment } from "@/src/types/office.types";

export const paymentService = {
  options: (invoiceId: string) => get<{ gateways: Gateway[]; waiting?: string }>(`/payments/options/${invoiceId}`),
  start: (input: { invoiceId: string; gateway: Gateway }) => post<{ url: string }>("/payments", input),
  /** Makes the server ask the gateway what became of this payment. */
  check: (id: string) => post<OnlinePayment>(`/payments/${id}/check`),
  extras: (invoiceId: string) => get<ExtraPayment[]>(`/payments/extra/${invoiceId}`),
  returned: (id: string) => post<{ status: string }>(`/payments/${id}/returned`),
};
