import type { FieldConfig, Option } from "@/src/components/forms/Field";

export const doctorFields = (departments: Option[]): FieldConfig[] => [
  { name: "name", label: "Full name", required: true, placeholder: "Dr. Farhana Kabir" },
  { name: "phone", label: "Mobile number", type: "tel", required: true, hint: "Used to sign in." },
  { name: "email", label: "Email", type: "email" },
  { name: "departmentId", label: "Department", type: "select", required: true, options: departments },
  { name: "specialization", label: "Specialization", required: true },
  { name: "bmdcNo", label: "BMDC registration", required: true, hint: "Printed on prescriptions." },
  { name: "qualifications", label: "Qualifications", required: true, wide: true, placeholder: "MBBS, FCPS (Medicine)" },
  { name: "consultationFee", label: "Consultation fee (৳)", type: "money", required: true },
  { name: "experienceYears", label: "Years of experience", type: "number", min: 0, max: 70, required: true },
  { name: "chamber", label: "Room", placeholder: "Room 201" },
  { name: "bio", label: "About, for the public page", type: "textarea" },
];
