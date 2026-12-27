"use client";

import { useQuery } from "@tanstack/react-query";
import { Lock, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { settingService } from "@/src/apiservice/settingService";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { QueryView } from "@/src/components/shared/States";
import { useAction } from "@/src/hooks/useAction";
import { roleName } from "@/src/lib/options";
import type { Permission, Role } from "@/src/types/auth.types";
import type { RoleAccess } from "@/src/types/setting.types";

const GROUPS: { title: string; items: [Permission, string][] }[] = [
  { title: "Patients", items: [["patient.view", "See the patient list"], ["patient.create", "Register patients"], ["account.approve", "Approve account requests"], ["patient.update", "Edit patient details"], ["patient.delete", "Archive patients"], ["record.view", "Open medical histories"], ["document.upload", "Upload medical reports"]] },
  { title: "Appointments", items: [["appointment.view", "See appointments"], ["appointment.book", "Book for patients"], ["appointment.manage", "Confirm, move, check in and cancel"], ["schedule.manage", "Set doctor schedules"], ["message.manage", "Answer website messages"], ["consultation.write", "Write diagnoses and prescriptions"]] },
  { title: "Laboratory", items: [["lab.order", "Request tests"], ["lab.process", "Collect samples and enter results"], ["lab.catalog", "Change test prices"]] },
  { title: "Rooms and beds", items: [["room.view", "See rooms and beds"], ["room.allocate", "Admit and discharge"], ["room.manage", "Add and edit rooms"]] },
  { title: "Billing", items: [["billing.view", "See bills"], ["billing.create", "Create bills"], ["billing.collect", "Receive payments"], ["billing.refund", "Give refunds"], ["billing.void", "Void bills"]] },
  { title: "Hospital", items: [["doctor.view", "See doctor details"], ["doctor.manage", "Add and edit doctors"], ["staff.manage", "Add and edit staff"], ["account.manage", "See accounts and give new passwords"], ["department.manage", "Add and edit departments"]] },
  { title: "Oversight", items: [["report.view", "See reports"], ["audit.view", "Read the audit log"], ["settings.manage", "Change hospital settings"], ["role.manage", "Change roles and access"]] },
];
const same = (a: Permission[], b: Permission[]) => a.length === b.length && a.every((p) => b.includes(p));

function RoleForm({ role }: { role: RoleAccess }) {
  const [chosen, setChosen] = useState(role.permissions);
  const save = useAction(settingService.saveRole);
  return (
    <Panel
      title={roleName(role.key)}
      description={role.locked ? "Always has full access, so nobody can be locked out by mistake. Diagnoses and lab results stay with doctors and the laboratory." : `${role.people} ${role.people === 1 ? "person has" : "people have"} this role. Changes work at once.`}
      action={
        !role.locked && !same(chosen, role.defaults) ? (
          <Button variant="ghost" size="sm" onClick={() => setChosen(role.defaults)}>
            <RotateCcw /> Standard access
          </Button>
        ) : undefined
      }
    >
      <div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
        {GROUPS.map((group) => {
          const items = group.items.filter(([key]) => role.grantable.includes(key) || role.permissions.includes(key));
          if (!items.length) return null;
          return (
            <fieldset key={group.title} disabled={role.locked}>
              <legend className="mb-2 font-semibold text-foreground">{group.title}</legend>
              {items.map(([key, text]) => (
                <label key={key} className="flex min-h-9 items-center gap-3">
                  <input type="checkbox" checked={chosen.includes(key)} onChange={(e) => setChosen((c) => (e.target.checked ? [...c, key] : c.filter((p) => p !== key)))} className="size-4.5 accent-primary" />
                  {text}
                </label>
              ))}
            </fieldset>
          );
        })}
      </div>
      {!role.locked && (
        <div className="mt-6 flex justify-end border-t pt-4">
          <Button pending={save.isPending} disabled={same(chosen, role.permissions)} onClick={() => save.mutate({ key: role.key, permissions: chosen })}>
            Save access
          </Button>
        </div>
      )}
    </Panel>
  );
}

export function RoleEditor() {
  const [key, setKey] = useState<Role>("admin");
  const query = useQuery({ queryKey: ["roles"], queryFn: settingService.roles });
  return (
    <>
      <PageHeader title="Roles and access" description="What each role can see and do. Give a person their role on the Staff page." />
      <QueryView query={query}>
        {(roles) => {
          const role = roles.find((r) => r.key === key);
          return (
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
              <div role="group" aria-label="Role" className="flex gap-1 overflow-x-auto rounded-xl border bg-card p-2 lg:flex-col">
                {roles.map((r) => (
                  <button key={r.key} type="button" aria-pressed={r.key === key} onClick={() => setKey(r.key)} className={cn("flex h-10 shrink-0 items-center gap-2 rounded-lg px-3 text-left font-medium whitespace-nowrap transition-colors", r.key === key ? "bg-secondary text-secondary-foreground" : "hover:bg-muted")}>
                    {roleName(r.key)}
                    {r.locked && <Lock className="size-3.5" aria-label="Can't be changed" />}
                    <span className="ml-auto pl-3 text-sm font-normal text-muted-foreground tabular-nums">{r.people}</span>
                  </button>
                ))}
              </div>
              {/* A new key starts the form again with the saved access */}
              {role && <RoleForm key={`${role.key}:${role.permissions.join()}`} role={role} />}
            </div>
          );
        }}
      </QueryView>
    </>
  );
}
