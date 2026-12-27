"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authService } from "@/src/apiservice/authService";
import { homeOf, useAuth } from "@/src/app/provider/AuthProvider";
import { RecordForm } from "@/src/components/forms/RecordForm";
import type { FieldConfig } from "@/src/components/forms/Field";
import { useAction } from "@/src/hooks/useAction";
import { AuthCard } from "./AuthCard";

const fields: FieldConfig[] = [
  { name: "identifier", label: "Username, mobile number or email", required: true, wide: true, autoComplete: "username" },
  { name: "password", label: "Password", type: "password", required: true, wide: true, autoComplete: "current-password" },
  { name: "remember", label: "Keep me signed in", type: "checkbox", hint: "Only on your own device, not on a shared hospital computer." },
];

export function LoginForm() {
  const { setUser } = useAuth();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const login = useAction(authService.login, (user) => {
    setUser(user);
    if (user.mustChangePassword) return router.replace("/new-password");
    // Only follow links inside this site, and inside the area this person may use
    const home = homeOf(user);
    router.replace(next === home || next?.startsWith(`${home}/`) ? next : home);
  });
  const suffix = next ? `?next=${encodeURIComponent(next)}` : "";
  return (
    <AuthCard
      title="Sign in"
      text="For patients, doctors and hospital staff."
      footer={
        <>
          New patient?{" "}
          <Link href={`/register${suffix}`} className="font-semibold text-primary underline underline-offset-4">
            Ask for an account
          </Link>
        </>
      }
    >
      <RecordForm fields={fields} submitLabel="Sign in" pending={login.isPending} error={login.error} onSubmit={(v) => login.mutate(v as Parameters<typeof authService.login>[0])} />
      <div className="mt-6 flex flex-wrap justify-between gap-3 text-sm font-semibold text-primary">
        <Link href="/forgot-password" className="rounded-lg py-1 hover:underline">
          Forgot your password?
        </Link>
        <Link href="/activate" className="rounded-lg py-1 hover:underline">
          I have a code for a new account
        </Link>
      </div>
    </AuthCard>
  );
}
