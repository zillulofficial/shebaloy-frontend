"use client";

import { useQuery } from "@tanstack/react-query";
import { doctorService } from "@/src/apiservice/doctorService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { PasswordForm } from "@/src/app/segments/AuthPageSegments/PasswordForm";
import { PhotoField } from "@/src/app/segments/DoctorPageSegments/PhotoField";
import type { FieldConfig } from "@/src/components/forms/Field";
import { RecordForm } from "@/src/components/forms/RecordForm";
import { Details } from "@/src/components/shared/Details";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { QueryView } from "@/src/components/shared/States";
import { useAction } from "@/src/hooks/useAction";
import { money } from "@/src/lib/format";
import { shiftText } from "@/src/lib/schedule";
import { roleName, WEEK } from "@/src/lib/options";

const doctorFields: FieldConfig[] = [
  { name: "qualifications", label: "Qualifications", required: true, wide: true },
  { name: "experienceYears", label: "Years of experience", type: "number", min: 0, max: 70, required: true },
  { name: "email", label: "Email", type: "email" },
  { name: "bio", label: "About you, for the public page", type: "textarea" },
];

function DoctorProfile() {
  const query = useQuery({ queryKey: ["doctors", "me"], queryFn: doctorService.me });
  const save = useAction(doctorService.updateMe);
  return (
    <QueryView query={query}>
      {(d) => (
        <>
          <Panel title="Your public profile" description="Your name, fee and department are changed by an administrator.">
            <PhotoField doctor={d} own />
            <RecordForm fields={doctorFields} initial={d} submitLabel="Save profile" pending={save.isPending} error={save.error} onSubmit={save.mutate} />
          </Panel>
          <Panel title="Your week" description="Ask the front desk to change your hours.">
            <Details items={[...WEEK.map((day): [string, string] => [day.label, d.weeklySchedule.filter((s) => s.day === day.value).map(shiftText).join(", ")]), ["Consultation fee", money(d.consultationFee)], ["Room", d.chamber]]} />
          </Panel>
        </>
      )}
    </QueryView>
  );
}

export function StaffProfile() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <>
      <PageHeader title="Your profile" />
      <div className="grid max-w-3xl grid-cols-1 gap-6">
        <Panel>
          <Details items={[["Name", user.name], ["Role", roleName(user.role)], ["Mobile number", user.phone], ["Email", user.email]]} />
        </Panel>
        {user.role === "doctor" && <DoctorProfile />}
        <Panel title="Change password" description="Your other devices are signed out.">
          <PasswordForm />
        </Panel>
      </div>
    </>
  );
}
