import type { FieldConfig } from "@/src/components/forms/Field";
import { today } from "@/src/lib/format";
import { BLOOD_GROUPS, GENDERS } from "@/src/lib/options";

const phone: FieldConfig = { name: "phone", label: "Mobile number", type: "tel", required: true, placeholder: "01712345678" };
/** What patients can change themselves: everything except the mobile number they sign in with. */
export const profileFields: FieldConfig[] = [
  { name: "name", label: "Full name", required: true },
  { name: "dateOfBirth", label: "Date of birth", type: "date", required: true, max: today() },
  { name: "gender", label: "Gender", type: "select", options: GENDERS, required: true },
  { name: "bloodGroup", label: "Blood group", type: "select", options: BLOOD_GROUPS },
  { name: "email", label: "Email", type: "email" },
  { name: "address", label: "Address" },
  { name: "emergencyName", label: "Emergency contact" },
  { name: "emergencyPhone", label: "Emergency mobile", type: "tel" },
  { name: "allergies", label: "Allergies", wide: true, placeholder: "For example penicillin" },
  { name: "conditions", label: "Long-term conditions", wide: true, placeholder: "For example diabetes" },
];
export const patientFields: FieldConfig[] = [profileFields[0]!, phone, ...profileFields.slice(1)];
export const newPatientFields: FieldConfig[] = [...patientFields, { name: "createLogin", label: "Open a patient portal login", type: "checkbox", hint: "You get a temporary password to give to the patient." }];
