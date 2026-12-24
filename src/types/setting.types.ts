import type { Permission, Role } from "./auth.types";
import type { Shift } from "./people.types";

export type Facility = "emergency" | "icu" | "laboratory" | "pharmacy" | "imaging" | "ambulance" | "rooms";
export type Hospital = {
  name: string;
  tagline?: string;
  phone?: string;
  emergencyPhone?: string;
  email?: string;
  address?: string;
  visitingHours?: string;
  workingHours: Shift[];
  facilities: Facility[];
  about?: string;
  mission?: string;
  accreditations?: string;
  invoicePrefix: string;
  invoiceNote?: string;
  paperSize: "A4" | "A5";
  logoVersion?: number;
};
export type RoleAccess = { key: Role; locked: boolean; people: number; permissions: Permission[]; defaults: Permission[]; grantable: Permission[] };
