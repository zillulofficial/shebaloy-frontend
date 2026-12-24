import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/src/app/segments/AuthPageSegments/LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
