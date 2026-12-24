import type { Role } from "./auth.types";
import type { Day } from "./common.types";

export type Patient = {
  _id: string;
  patientNo: string;
  userId?: string;
  name: string;
  phone: string;
  email?: string;
  gender: "male" | "female" | "other";
  dateOfBirth: string;
  bloodGroup?: string;
  address?: string;
  emergencyName?: string;
  emergencyPhone?: string;
  allergies?: string;
  conditions?: string;
  isArchived: boolean;
  createdAt: string;
};
export type PatientRef = Pick<Patient, "_id" | "name" | "patientNo" | "phone" | "gender" | "dateOfBirth">;

export type Department = { _id: string; name: string; code: string; description?: string; services?: string; commonTests?: string; icon: string; isActive: boolean; doctors: number };
export type Shift = { day: Day; start: string; end: string };

export type PublicDoctor = {
  _id: string;
  name: string;
  departmentId: string;
  specialization: string;
  qualifications: string;
  bmdcNo: string;
  experienceYears: number;
  consultationFee: number;
  chamber?: string;
  bio?: string;
  photoVersion?: number;
  slotMinutes: number;
  weeklySchedule: Shift[];
};
export type Doctor = Omit<PublicDoctor, "departmentId"> & {
  doctorNo: string;
  departmentId: { _id: string; name: string; icon: string } | null;
  phone: string;
  email?: string;
  leaveDates: string[];
  isActive: boolean;
};
export type Directory = { departments: Pick<Department, "_id" | "name" | "code" | "description" | "icon" | "services" | "commonTests">[]; doctors: PublicDoctor[] };

export type Staff = {
  _id: string;
  staffNo: string;
  name: string;
  phone: string;
  email?: string;
  designation: string;
  departmentId?: { _id: string; name: string } | null;
  shift: "morning" | "evening" | "night";
  joinedOn?: string;
  loginRole?: Exclude<Role, "doctor" | "patient">;
  isActive: boolean;
};
