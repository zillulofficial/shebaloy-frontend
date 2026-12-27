import type { Appointment, AppointmentStatus } from "./care.types";

export type Admission = { _id: string; admissionNo: string; bed: number; note?: string; admittedAt: string; patientId: { _id: string; name: string; patientNo: string } };
export type Room = { _id: string; roomNo: string; type: "ward" | "cabin" | "icu"; floor: string; beds: number; dailyRate: number; isActive: boolean; occupied: Admission[] };

export type InvoiceStatus = "unpaid" | "partial" | "paid" | "refunded" | "void";
export type DeskMethod = "cash" | "card" | "bkash" | "nagad" | "bank";
export type PaymentMethod = DeskMethod | "online";
export type Gateway = "sslcommerz" | "stripe";
/** "extra": money that arrived for a bill that was already settled. */
export type OnlinePayment = { status: "pending" | "failed" | "paid" | "extra" | "returned"; gateway: Gateway; amount: number };
export type ExtraPayment = { _id: string; gateway: Gateway; amount: number; reference?: string; updatedAt: string };
export type Charge = { key: string; description: string; quantity: number; unitPrice: number };
export type Invoice = {
  _id: string;
  invoiceNo: string;
  patientId: { _id: string; name: string; patientNo: string; phone: string; address?: string };
  items: { description: string; quantity: number; unitPrice: number; amount: number }[];
  subtotal: number;
  discount: number;
  total: number;
  paid: number;
  due: number;
  /** Missing on bills from before refunds existed. */
  refunded?: number;
  status: InvoiceStatus;
  payments: { amount: number; method: PaymentMethod; reference?: string; receivedBy: string; at: string }[];
  refunds?: { amount: number; method: PaymentMethod; reason: string; refundedBy: string; at: string }[];
  createdByName: string;
  voidReason?: string;
  createdAt: string;
};
export type InvoiceInput = { patientId: string; sources: string[]; extras: { description: string; quantity: number; unitPrice: number }[]; discount: number };

export type Report = {
  from: string;
  to: string;
  totals: { appointments: number; patients: number; received: number; refunded: number; billed: number; due: number; bills: number };
  byStatus: Partial<Record<AppointmentStatus, number>>;
  byDepartment: { name: string; count: number }[];
  byDoctor: { name: string; visits: number; completed: number }[];
  methods: { method: PaymentMethod; amount: number }[];
  days: { date: string; appointments: number; patients: number; revenue: number }[];
};
type Beds = { total: number; used: number };
type Unpaid = { due: number; count: number };
export type AdminDashboard = { kind: "overview"; patients: number; doctors: number; departments: number; report: Report; beds: Beds; unpaid: Unpaid; queue: Appointment[]; activity?: AuditLog[] };
export type DoctorDashboard = { kind: "doctor"; queue: Appointment[]; patients: number; upcoming: number; pendingLab: number };
/** Only the parts this role may see. */
export type DeskDashboard = { kind: "desk"; queue?: Appointment[]; requests?: Appointment[]; beds?: Beds; unpaid?: Unpaid; received?: Report["methods"] };
export type LabDashboard = { kind: "lab"; requested: number; collected: number; completed: number };
export type Dashboard = AdminDashboard | DoctorDashboard | DeskDashboard | LabDashboard;

export type AuditLog = { _id: string; actorName: string; actorRole: string; action: string; description: string; ip?: string; createdAt: string };
