"use client";

import { useRouter } from "next/navigation";
import { homeOf, useAuth } from "@/src/app/provider/AuthProvider";
import { AuthCard } from "./AuthCard";
import { PasswordForm } from "./PasswordForm";

export function NewPassword() {
  const { setUser } = useAuth();
  const router = useRouter();
  return (
    <AuthCard title="Choose your own password" text="You signed in with a temporary password. Enter it once more, then choose one only you know. You can pick a username too.">
      <PasswordForm
        onDone={(user) => {
          setUser(user);
          router.replace(homeOf(user));
        }}
      />
    </AuthCard>
  );
}
