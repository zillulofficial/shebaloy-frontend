export type Role = "super_admin" | "admin" | "doctor" | "receptionist" | "nurse" | "accountant" | "lab_technician" | "patient";

/** Same keys as the backend's config/permissions.ts */
export type Permission =
  | "patient.view" | "patient.create" | "patient.update" | "patient.delete"
  | "record.view"
  | "doctor.view" | "doctor.manage"
  | "staff.manage" | "department.manage"
  | "schedule.manage"
  | "appointment.view" | "appointment.book" | "appointment.manage"
  | "consultation.write"
  | "lab.order" | "lab.process" | "lab.catalog"
  | "document.upload"
  | "room.view" | "room.allocate" | "room.manage"
  | "billing.view" | "billing.create" | "billing.collect" | "billing.refund" | "billing.void" | "message.manage" | "account.approve" | "account.manage"
  | "report.view" | "audit.view"
  | "settings.manage" | "role.manage";

export type SessionUser = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  username?: string;
  role: Role;
  patientId?: string;
  doctorId?: string;
  mustChangePassword: boolean;
  permissions: Permission[];
};
export type RegisterInput = { name: string; phone: string; email?: string; gender: string; dateOfBirth: string; channel: Channel };
/** One login on the credentials page. */
export type Account = {
  _id: string;
  name: string;
  username?: string;
  phone: string;
  email?: string;
  role: Role;
  isActive: boolean;
  mustChangePassword: boolean;
  /** Waiting for the person to enter the emailed code */
  isInvited?: boolean;
  lastLoginAt?: string;
};
export type AccountAccess = { name: string; username?: string; phone: string; temporaryPassword: string };
/** `problem` says why the email did not go out. */
export type NewAccount = { name: string; phone: string; email: string; isInvited: boolean; problem?: string };
export type Channel = "sms" | "email";
/** "setup" is for a new account, "reset" for a forgotten password. */
export type CodePurpose = "setup" | "reset";
export type AccountRequest = {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  gender: string;
  dateOfBirth: string;
  channel: Channel;
  status: "pending" | "approved" | "completed" | "rejected";
  decidedBy?: string;
  rejectReason?: string;
  createdAt: string;
};
