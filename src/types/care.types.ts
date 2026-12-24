import type { PatientRef } from "./people.types";

export type AppointmentStatus = "requested" | "confirmed" | "checked_in" | "in_consultation" | "completed" | "cancelled" | "no_show";
export type DoctorRef = { _id: string; name: string; specialization?: string; qualifications?: string; bmdcNo?: string; chamber?: string };
export type Slots = { onLeave: boolean; slots: { time: string; available: boolean }[] };

export type Appointment = {
  _id: string;
  appointmentNo: string;
  patientId: PatientRef;
  doctorId: DoctorRef;
  departmentId: { _id: string; name: string };
  date: string;
  time: string;
  status: AppointmentStatus;
  token?: number;
  reason?: string;
  fee: number;
  bookedBy: "patient" | "desk";
  cancelReason?: string;
};

export type Medicine = { name: string; dose?: string; frequency?: string; duration?: string; instructions?: string };
export type Vitals = { bloodPressure?: string; pulse?: string; temperature?: string; weight?: string; oxygen?: string };
export type DiagnosisCode = { code: string; title: string };
export type Consultation = { _id: string; appointmentId: string; date: string; doctorId: DoctorRef; vitals?: Vitals; symptoms?: string; diagnosis: string; codes?: DiagnosisCode[]; notes?: string; followUpDate?: string };
export type Prescription = { _id: string; appointmentId: string; prescriptionNo: string; doctorId: DoctorRef; patientId: PatientRef; diagnosis?: string; medicines: Medicine[]; advice?: string; followUpDate?: string; createdAt: string };
export type ConsultationInput = { vitals: Vitals; symptoms?: string; diagnosis: string; codes: DiagnosisCode[]; notes?: string; medicines: Medicine[]; advice?: string; followUpDate?: string; complete: boolean };

export type LabStatus = "requested" | "sample_collected" | "completed" | "cancelled";
export type LabFlag = "normal" | "low" | "high" | "abnormal";
export type LabTest = { _id: string; code: string; name: string; category: string; price: number; unit?: string; referenceRange?: string; isActive: boolean };
export type LabOrder = {
  _id: string;
  orderNo: string;
  patientId: PatientRef;
  doctorId: DoctorRef;
  tests: { testId: string; name: string; price: number; unit?: string; referenceRange?: string }[];
  status: LabStatus;
  instructions?: string;
  results: { testId: string; value: string; flag: LabFlag }[];
  remarks?: string;
  completedBy?: string;
  completedAt?: string;
  createdAt: string;
};
export type ReportFile = { _id: string; title: string; mimeType: string; size: number; uploadedBy: string; createdAt: string };
export type MedicalRecord = { consultations: Consultation[]; prescriptions: Prescription[]; labOrders: LabOrder[]; documents: ReportFile[] };
export type Visit = { appointment: Appointment; consultation: Consultation | null; prescription: Prescription | null; labOrders: LabOrder[] };
