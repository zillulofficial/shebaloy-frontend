import type { Option } from "@/src/components/forms/Field";
import type { Role } from "@/src/types/auth.types";
import type { Day } from "@/src/types/common.types";
import type { Facility } from "@/src/types/setting.types";
import type { Gateway } from "@/src/types/office.types";

const same = (values: string[]): Option[] => values.map((v) => ({ value: v, label: v }));

export const GENDERS: Option[] = [{ value: "male", label: "Male" }, { value: "female", label: "Female" }, { value: "other", label: "Other" }];
export const BLOOD_GROUPS = same(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]);
export const SHIFTS: Option[] = [{ value: "morning", label: "Morning" }, { value: "evening", label: "Evening" }, { value: "night", label: "Night" }];
export const REQUEST_STATUSES: Option[] = [{ value: "pending", label: "Waiting" }, { value: "approved", label: "Approved" }, { value: "completed", label: "Account ready" }, { value: "rejected", label: "Rejected" }];
export const ACTIVE: Option[] = [{ value: "true", label: "Active" }, { value: "false", label: "Removed" }];
const ROLE_NAMES: Record<Role, string> = { super_admin: "Super admin", admin: "Administrator", doctor: "Doctor", receptionist: "Reception and billing", nurse: "Nurse", accountant: "Accounts", lab_technician: "Laboratory", patient: "Patient" };
export const roleName = (role: string) => ROLE_NAMES[role as Role] ?? role;
export const ALL_ROLES: Option[] = Object.entries(ROLE_NAMES).map(([value, label]) => ({ value, label }));
/** What a staff member can sign in as. Doctors and patients get theirs with their own profile. */
export const LOGIN_ROLES: Option[] = (["receptionist", "nurse", "accountant", "lab_technician", "admin", "super_admin"] as const).map((value) => ({ value, label: ROLE_NAMES[value] }));
/** Departments that are still open, for a select. */
export const departmentOptions = (departments: { _id: string; name: string; isActive: boolean }[]): Option[] => departments.filter((d) => d.isActive).map((d) => ({ value: d._id, label: d.name }));
export const ROOM_TYPES: Option[] = [{ value: "ward", label: "Ward" }, { value: "cabin", label: "Cabin" }, { value: "icu", label: "ICU" }];
export const PAYMENT_METHODS: Option[] = [{ value: "cash", label: "Cash" }, { value: "card", label: "Card" }, { value: "bkash", label: "bKash" }, { value: "nagad", label: "Nagad" }, { value: "bank", label: "Bank" }];
/** Money paid online can also go back through the gateway. */
export const REFUND_METHODS: Option[] = [...PAYMENT_METHODS, { value: "online", label: "Online" }];
const GATEWAY_NAMES: Record<Gateway, string> = { sslcommerz: "SSLCommerz", stripe: "Stripe" };
export const gatewayName = (gateway: Gateway) => GATEWAY_NAMES[gateway];
export const methodName = (method: string) => REFUND_METHODS.find((m) => m.value === method)?.label ?? method;
export const WEEK: { value: Day; label: string }[] = [
  { value: "sat", label: "Saturday" }, { value: "sun", label: "Sunday" }, { value: "mon", label: "Monday" }, { value: "tue", label: "Tuesday" },
  { value: "wed", label: "Wednesday" }, { value: "thu", label: "Thursday" }, { value: "fri", label: "Friday" },
];
export const FACILITIES: { value: Facility; label: string }[] = [
  { value: "emergency", label: "Emergency" }, { value: "icu", label: "Intensive care (ICU)" }, { value: "laboratory", label: "Laboratory" }, { value: "pharmacy", label: "Pharmacy" },
  { value: "imaging", label: "X-ray and ultrasound" }, { value: "ambulance", label: "Ambulance" }, { value: "rooms", label: "Wards and cabins" },
];
