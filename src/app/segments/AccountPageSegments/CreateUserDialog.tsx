"use client";

import { useQuery } from "@tanstack/react-query";
import { KeyRound, MailCheck, WandSparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { accountService } from "@/src/apiservice/accountService";
import { departmentService } from "@/src/apiservice/departmentService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { Field, type FieldConfig, type Option } from "@/src/components/forms/Field";
import { fieldErrors, RecordForm } from "@/src/components/forms/RecordForm";
import { AccessDialog } from "@/src/components/shared/AccessDialog";
import { useAction } from "@/src/hooks/useAction";
import { ALL_ROLES, departmentOptions } from "@/src/lib/options";
import { strongPassword } from "@/src/lib/password";
import type { NewAccount, Permission } from "@/src/types/auth.types";
import { doctorFields } from "../DoctorPageSegments/doctorFields";
import { patientFields } from "../PatientPageSegments/patientFields";
import { staffFields } from "../StaffPageSegments/staffFields";

const MODES = [
  { value: "direct", label: "Create directly", text: "You set the password and we email it. They can sign in at once.", icon: KeyRound },
  { value: "verify", label: "Ask them to verify", text: "We email a code that works for 24 hours. They choose their own password.", icon: MailCheck },
] as const;
type Mode = (typeof MODES)[number]["value"];

const ROLE: FieldConfig = { name: "role", label: "Role", type: "select", required: true };
const PASSWORD: FieldConfig = { name: "password", label: "First password", required: true, hint: "At least 8 characters, with a letter and a number. They must change it at the first sign-in." };

/** The same backend rule: each role needs the permission for its own list. */
const neededFor = (role: string): Permission => (role === "doctor" ? "doctor.manage" : role === "patient" ? "patient.create" : "staff.manage");

/** The profile of the role. The password or the code goes to the email, so here it is always needed. */
function fieldsOf(role: string, departments: Option[]) {
  const fields = role === "doctor" ? doctorFields(departments) : role === "patient" ? patientFields : staffFields(departments).filter((f) => f.name !== "loginRole");
  return fields.map((f) => (f.name === "email" ? { ...f, required: true } : f));
}

/** Makes an account without a request: either ready at once, or after the person enters a code. */
export function CreateUserDialog({ onClose }: { onClose: () => void }) {
  const { user, can } = useAuth();
  const { data: departments = [] } = useQuery({ queryKey: ["departments"], queryFn: departmentService.list });
  const [role, setRole] = useState("");
  const [mode, setMode] = useState<Mode>("direct");
  const [password, setPassword] = useState("");
  const [made, setMade] = useState<NewAccount>();
  const create = useAction(accountService.create, setMade);
  const roles = ALL_ROLES.filter(({ value }) => can(neededFor(value)) && (user?.role === "super_admin" || (value !== "admin" && value !== "super_admin")));

  if (made && !made.isInvited)
    return <AccessDialog access={{ name: made.name, phone: made.phone, temporaryPassword: password.trim() }} note={made.problem ? `${made.problem} Give these to the person yourself.` : `We sent these to ${made.email}.`} onClose={onClose} />;
  if (made)
    return (
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{made.problem ? "The code was not sent" : "Code sent"}</DialogTitle>
            <DialogDescription>
              {made.problem ? `The account of ${made.name} is saved. ${made.problem} Use “Send code again” in the list.` : `We emailed a code to ${made.email}. ${made.name} enters it on the “Activate your account” page within 24 hours.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={onClose}>Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create user</DialogTitle>
          <DialogDescription>For a patient who is already registered, open their page and choose “Open portal login”.</DialogDescription>
        </DialogHeader>
        <Field field={{ ...ROLE, options: roles }} value={role} onChange={(v) => setRole(String(v))} />
        {role && (
          <RecordForm
            fields={fieldsOf(role, departmentOptions(departments))}
            submitLabel={mode === "direct" ? "Create and email password" : "Create and email code"}
            pending={create.isPending}
            error={create.error}
            onSubmit={(values) => create.mutate({ ...values, role, mode, ...(mode === "direct" && { password: password.trim() }) })}
            footer={(submit) => (
              <>
                <fieldset className="mt-6">
                  <legend className="mb-1.5 text-sm font-medium">How should they get in?</legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {MODES.map(({ value, label, text, icon: Icon }) => (
                      <label key={value} className="relative flex cursor-pointer flex-col gap-2 rounded-2xl border border-input bg-card p-4 transition-[border-color,background-color] duration-quick hover:border-primary/60 has-checked:border-primary has-checked:bg-secondary has-focus-visible:ring-3 has-focus-visible:ring-ring/50">
                        <input type="radio" name="mode" value={value} checked={mode === value} onChange={() => setMode(value)} className="absolute top-4 right-4 size-5 accent-primary" />
                        <Icon className="size-6 text-primary" aria-hidden />
                        <span>
                          <span className="block font-semibold">{label}</span>
                          <span className="block text-sm text-muted-foreground">{text}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                {mode === "direct" && (
                  <div className="mt-4 grid gap-2">
                    <Field field={PASSWORD} value={password} error={fieldErrors(create.error).password} onChange={(v) => setPassword(String(v))} />
                    <Button type="button" variant="outline" className="justify-self-start" onClick={() => setPassword(strongPassword())}>
                      <WandSparkles /> Make a strong password
                    </Button>
                  </div>
                )}
                <DialogFooter className="mt-6">
                  <Button type="button" variant="outline" onClick={onClose}>
                    Go back
                  </Button>
                  {submit}
                </DialogFooter>
              </>
            )}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
