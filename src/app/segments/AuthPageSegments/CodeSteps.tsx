"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { authService } from "@/src/apiservice/authService";
import { homeOf, useAuth } from "@/src/app/provider/AuthProvider";
import { Field, type FieldConfig } from "@/src/components/forms/Field";
import { RecordForm } from "@/src/components/forms/RecordForm";
import { useAction } from "@/src/hooks/useAction";
import { errorMessage } from "@/src/lib/api";
import type { Channel, CodePurpose } from "@/src/types/auth.types";
import { AuthCard } from "./AuthCard";
import { ChannelChoice, useChannels } from "./ChannelChoice";
import { CodeInput } from "./CodeInput";
import { NEW_PASSWORD, USERNAME } from "./PasswordForm";

const RESEND_SECONDS = 60;
const TEXTS = {
  setup: { title: "Activate your account", who: "We send you a code once the hospital has approved your request or made an account for you. Tell us who you are first.", code: "Enter the 6 numbers from the message we sent you.", password: "Choose the username and password you will sign in with.", submit: "Finish my account" },
  reset: { title: "Forgot your password?", who: "We send a code to your mobile number or email.", code: "If those details match an account, a code is on its way. It works for 10 minutes.", password: "Your code is correct. Choose a new password. Your other devices are signed out.", submit: "Save new password" },
};
const STEPS = ["You", "Code", "Password"];

function Progress({ at }: { at: number }) {
  return (
    <ol className="mb-8 grid grid-cols-3 gap-2 text-sm">
      {STEPS.map((name, i) => (
        <li key={name} aria-current={i === at ? "step" : undefined} className={cn(i <= at ? "font-semibold text-ink" : "text-muted-foreground")}>
          <span aria-hidden className="mb-2 block h-1.5 overflow-hidden rounded-full bg-border">
            <span className={cn("block h-full origin-left rounded-full bg-coral transition-transform duration-enter ease-enter", i > at && "scale-x-0")} />
          </span>
          {name}
        </li>
      ))}
    </ol>
  );
}

/** Three steps for a new account and for a forgotten password: who you are, the code, then the password. */
export function CodeSteps({ purpose }: { purpose: CodePurpose }) {
  const { setUser } = useAuth();
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [channel, setChannel] = useState<Channel>("email");
  const [step, setStep] = useState(0);
  const [code, setCode] = useState("");
  const [ticket, setTicket] = useState("");
  const [wait, setWait] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const text = TEXTS[purpose];
  const isSetup = purpose === "setup";
  const emailOnly = useChannels().data?.sms === false;
  const intro = !isSetup && emailOnly ? "We send a code to the email of your account. If it has no email, ask the hospital for a new password." : text.who;

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);
  // The code field takes the focus by itself
  useEffect(() => {
    if (step === 2) heading.current?.focus();
  }, [step]);

  const send = useAction(authService.sendCode, () => {
    setWait(RESEND_SECONDS);
    setCode("");
    setStep(1);
  });
  const verify = useAction(authService.verifyCode, (data) => {
    setTicket(data.ticket);
    setStep(2);
  });
  const save = useAction(isSetup ? authService.setup : authService.reset, (user) => {
    setUser(user);
    router.replace(homeOf(user));
  });
  const requestCode = () => send.mutate({ purpose, identifier, channel });
  const check = (value: string) => verify.mutate({ purpose, identifier, code: value });

  const who: FieldConfig = { name: "identifier", label: isSetup ? "Mobile number or email you registered with" : "Username, mobile number or email", required: true, wide: true, autoComplete: "username" };
  return (
    <AuthCard
      title={text.title}
      text={[intro, text.code, text.password][step]!}
      footer={
        <Link href="/login" className="inline-block py-2 font-semibold text-primary underline underline-offset-4">
          Back to sign in
        </Link>
      }
    >
      <Progress at={step} />
      <h2 ref={heading} tabIndex={-1} className="sr-only">
        Step {step + 1} of 3: {STEPS[step]}
      </h2>
      {step === 0 && (
        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            // The code of a new account was sent when it was approved
            if (isSetup) setStep(1);
            else requestCode();
          }}
        >
          <Field field={who} value={identifier} onChange={(v) => setIdentifier(String(v))} />
          {!isSetup && <ChannelChoice value={channel} onChange={setChannel} />}
          <Button type="submit" pending={send.isPending}>
            {isSetup ? "Continue" : "Send my code"}
          </Button>
        </form>
      )}
      {step === 1 && (
        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            check(code);
          }}
        >
          <CodeInput
            value={code}
            error={verify.error && !verify.isPending ? errorMessage(verify.error) : undefined}
            onChange={(value) => {
              setCode(value);
              if (verify.isError) verify.reset();
              if (value.length === 6 && !verify.isPending) check(value);
            }}
          />
          <Button type="submit" pending={verify.isPending} disabled={code.length < 6}>
            Check the code
          </Button>
          <div className="flex flex-wrap justify-between gap-x-3 text-sm">
            <button type="button" onClick={() => { setStep(0); setCode(""); verify.reset(); }} className="rounded-lg py-2.5 font-semibold text-primary hover:underline">
              Change my details
            </button>
            <button type="button" disabled={wait > 0 || send.isPending} onClick={requestCode} className="rounded-lg py-2.5 font-semibold text-primary tabular-nums hover:underline disabled:text-muted-foreground disabled:no-underline">
              {wait > 0 ? `Send a new code in ${wait} s` : "Send a new code"}
            </button>
          </div>
        </form>
      )}
      {step === 2 && <RecordForm fields={isSetup ? [{ ...USERNAME, required: true }, { ...NEW_PASSWORD, name: "password", label: "Password" }] : [{ ...NEW_PASSWORD, name: "password" }]} submitLabel={text.submit} pending={save.isPending} error={save.error} onSubmit={(v) => save.mutate({ ...(v as { username: string; password: string }), ticket })} />}
    </AuthCard>
  );
}
