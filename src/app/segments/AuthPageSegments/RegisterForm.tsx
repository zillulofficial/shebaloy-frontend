"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { authService } from "@/src/apiservice/authService";
import type { FieldConfig } from "@/src/components/forms/Field";
import { RecordForm } from "@/src/components/forms/RecordForm";
import { DrawnTick } from "@/src/components/motion/DrawnTick";
import { useAction } from "@/src/hooks/useAction";
import { today } from "@/src/lib/format";
import { GENDERS } from "@/src/lib/options";
import type { Channel, RegisterInput } from "@/src/types/auth.types";
import { AuthCard } from "./AuthCard";
import { ChannelChoice } from "./ChannelChoice";

const fields = (channel: Channel): FieldConfig[] => [
  { name: "name", label: "Full name", required: true, wide: true, autoComplete: "name" },
  { name: "phone", label: "Mobile number", type: "tel", required: true, placeholder: "01712345678", autoComplete: "tel" },
  { name: "email", label: "Email", type: "email", required: channel === "email", autoComplete: "email" },
  { name: "dateOfBirth", label: "Date of birth", type: "date", required: true, max: today(), autoComplete: "bday" },
  { name: "gender", label: "Gender", type: "select", options: GENDERS, required: true },
];

export function RegisterForm() {
  const next = useSearchParams().get("next");
  const [channel, setChannel] = useState<Channel>("email");
  const request = useAction(authService.register);
  const sent = request.isSuccess ? request.variables : undefined;
  if (sent)
    return (
      <AuthCard title="Your request is sent" text={`Thank you, ${sent.name}. The hospital looks at it first.`}>
        <div role="status" className="rounded-3xl bg-good-soft p-6">
          <DrawnTick className="size-16" />
          <h2 className="mt-4 text-xl font-bold text-ink">What happens next</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5">
            <li>An administrator checks your request.</li>
            <li>
              When it is approved, a code goes to <strong className="break-all">{sent.channel === "email" ? sent.email : sent.phone}</strong>. It works for 24 hours.
            </li>
            <li>You enter the code, then choose your username and password.</li>
          </ol>
        </div>
        <Link href="/activate" className={buttonVariants({ size: "lg", round: true, className: "mt-6 w-full" })}>
          I have my code
        </Link>
      </AuthCard>
    );
  return (
    <AuthCard
      title="Ask for a patient account"
      text="Book doctors, and keep your prescriptions, reports and bills in one place. The hospital approves each request."
      footer={
        <>
          Already registered?{" "}
          <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="inline-block py-2 font-semibold text-primary underline underline-offset-4">
            Sign in
          </Link>
        </>
      }
    >
      <RecordForm
        fields={fields(channel)}
        submitLabel="Send my request"
        pending={request.isPending}
        error={request.error}
        onSubmit={({ email, ...v }) => request.mutate({ ...v, channel, ...(email && { email }) } as RegisterInput)}
        footer={(submit) => (
          <div className="mt-5 grid gap-6">
            <ChannelChoice value={channel} onChange={setChannel} />
            {submit}
          </div>
        )}
      />
    </AuthCard>
  );
}
