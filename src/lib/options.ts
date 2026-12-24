import type { Option } from "@/src/components/forms/Field";
import type { Day } from "@/src/types/common.types";

const same = (values: string[]): Option[] => values.map((v) => ({ value: v, label: v }));

export const GENDERS: Option[] = [{ value: "male", label: "Male" }, { value: "female", label: "Female" }, { value: "other", label: "Other" }];
export const BLOOD_GROUPS = same(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]);
export const SHIFTS: Option[] = [{ value: "morning", label: "Morning" }, { value: "evening", label: "Evening" }, { value: "night", label: "Night" }];
export const ACTIVE: Option[] = [{ value: "true", label: "Active" }, { value: "false", label: "Removed" }];
export const LOGIN_ROLES: Option[] = [{ value: "admin", label: "Administrator" }, { value: "receptionist", label: "Reception and billing" }, { value: "lab_technician", label: "Laboratory" }];
export const ROOM_TYPES: Option[] = [{ value: "ward", label: "Ward" }, { value: "cabin", label: "Cabin" }, { value: "icu", label: "ICU" }];
export const PAYMENT_METHODS: Option[] = [{ value: "cash", label: "Cash" }, { value: "card", label: "Card" }, { value: "bkash", label: "bKash" }, { value: "nagad", label: "Nagad" }, { value: "bank", label: "Bank" }];
export const methodName = (method: string) => PAYMENT_METHODS.find((m) => m.value === method)?.label ?? method;
export const WEEK: { value: Day; label: string }[] = [
  { value: "sat", label: "Saturday" }, { value: "sun", label: "Sunday" }, { value: "mon", label: "Monday" }, { value: "tue", label: "Tuesday" },
  { value: "wed", label: "Wednesday" }, { value: "thu", label: "Thursday" }, { value: "fri", label: "Friday" },
];
