import type { FieldConfig, Option } from "@/src/components/forms/Field";
import { LOGIN_ROLES, SHIFTS } from "@/src/lib/options";

export const staffFields = (departments: Option[]): FieldConfig[] => [
  { name: "name", label: "Full name", required: true },
  { name: "phone", label: "Mobile number", type: "tel", required: true },
  { name: "designation", label: "Job title", required: true, placeholder: "Senior nurse" },
  { name: "departmentId", label: "Department", type: "select", options: departments },
  { name: "shift", label: "Shift", type: "select", options: SHIFTS, required: true },
  { name: "joinedOn", label: "Joined on", type: "date" },
  { name: "email", label: "Email", type: "email" },
  { name: "loginRole", label: "System access", type: "select", options: LOGIN_ROLES, hint: "Leave empty for people who don't use the system." },
];
