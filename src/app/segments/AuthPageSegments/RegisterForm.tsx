"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authService } from "@/src/apiservice/authService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import type { FieldConfig } from "@/src/components/forms/Field";
import { RecordForm } from "@/src/components/forms/RecordForm";
import { useAction } from "@/src/hooks/useAction";
import { today } from "@/src/lib/format";
import { GENDERS } from "@/src/lib/options";
import type { RegisterInput } from "@/src/types/auth.types";
import { AuthCard } from "./AuthCard";

const fields: FieldConfig[] = [
  { name: "name", label: "Full name", required: true, wide: true, autoComplete: "name" },
  { name: "phone", label: "Mobile number", type: "tel", required: true, placeholder: "01712345678", autoComplete: "tel" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "dateOfBirth", label: "Date of birth", type: "date", required: true, max: today(), autoComplete: "bday" },
  { name: "gender", label: "Gender", type: "select", options: GENDERS, required: true },
  { name: "password", label: "Password", type: "password", required: true, wide: true, hint: "At least 8 characters, with a letter and a number.", autoComplete: "new-password" },
];

export function RegisterForm() {
  const { setUser } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const register = useAction(authService.register, (user) => {
    setUser(user);
    router.replace(next?.startsWith("/patient-portal") ? next : "/patient-portal");
  });
  return (
    <AuthCard
      title="Create your patient account"
      text="Book doctors, and keep your prescriptions, reports and bills in one place."
      footer={
        <>
          Already registered?{" "}
          <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="font-semibold text-primary underline underline-offset-4">
            Sign in
          </Link>
        </>
      }
    >
      <RecordForm fields={fields} submitLabel="Create account" pending={register.isPending} error={register.error} onSubmit={({ email, ...v }) => register.mutate({ ...v, ...(email && { email }) } as RegisterInput)} />
    </AuthCard>
  );
}
