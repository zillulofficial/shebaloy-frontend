"use client";

import { useQuery } from "@tanstack/react-query";
import { patientService } from "@/src/apiservice/patientService";
import { PasswordForm } from "@/src/app/segments/AuthPageSegments/PasswordForm";
import { profileFields } from "@/src/app/segments/PatientPageSegments/patientFields";
import { RecordForm } from "@/src/components/forms/RecordForm";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { QueryView } from "@/src/components/shared/States";
import { useAction } from "@/src/hooks/useAction";

export function MyProfile() {
  const query = useQuery({ queryKey: ["patients", "me"], queryFn: patientService.me });
  const save = useAction(patientService.updateMe);
  return (
    <>
      <PageHeader title="Your profile" description="Doctors see your allergies and conditions before they treat you, so keep them right." />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[3fr_2fr]">
        <QueryView query={query}>
          {(p) => (
            <Panel title={p.patientNo} description={`You sign in with ${p.phone}. Reception can change this number.`}>
              <RecordForm fields={profileFields} initial={p} submitLabel="Save profile" pending={save.isPending} error={save.error} onSubmit={save.mutate} />
            </Panel>
          )}
        </QueryView>
        <Panel title="Change password" description="Your other devices are signed out.">
          <PasswordForm />
        </Panel>
      </div>
    </>
  );
}
