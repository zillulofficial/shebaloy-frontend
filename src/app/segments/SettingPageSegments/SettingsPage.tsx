"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { settingService } from "@/src/apiservice/settingService";
import type { FieldConfig } from "@/src/components/forms/Field";
import { RecordForm } from "@/src/components/forms/RecordForm";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { QueryView } from "@/src/components/shared/States";
import { useAction } from "@/src/hooks/useAction";
import { FACILITIES, WEEK } from "@/src/lib/options";
import type { Shift } from "@/src/types/people.types";
import type { Facility, Hospital } from "@/src/types/setting.types";
import { LogoField } from "./LogoField";

const identity: FieldConfig[] = [
  { name: "name", label: "Hospital name", required: true, hint: "Shown on the website, bills and prescriptions." },
  { name: "tagline", label: "Line under the name" },
  { name: "phone", label: "Phone", type: "tel" },
  { name: "emergencyPhone", label: "Emergency phone", type: "tel", hint: "Always visible on the website." },
  { name: "email", label: "Email", type: "email" },
  { name: "address", label: "Address" },
  { name: "visitingHours", label: "Visiting hours for families", wide: true },
];
const story: FieldConfig[] = [
  { name: "about", label: "About the hospital", type: "textarea" },
  { name: "mission", label: "Mission", type: "textarea" },
  { name: "accreditations", label: "Licences and accreditations", type: "textarea", hint: "Only what the hospital really holds. Left out of the website when empty." },
];
const invoice: FieldConfig[] = [
  { name: "invoicePrefix", label: "Bill number starts with", required: true, hint: "INV gives INV-26-00001. Old bills keep their number." },
  { name: "paperSize", label: "Paper size", type: "select", required: true, options: [{ value: "A4", label: "A4" }, { value: "A5", label: "A5, half a page" }] },
  { name: "invoiceNote", label: "Note under every bill", type: "textarea" },
];

function HoursForm({ hospital, save }: { hospital: Hospital; save: ReturnType<typeof useSave> }) {
  const [hours, setHours] = useState<Shift[]>(hospital.workingHours);
  const [facilities, setFacilities] = useState<Facility[]>(hospital.facilities);
  const edit = (day: Shift["day"], part: Partial<Shift>) => setHours((list) => list.map((h) => (h.day === day ? { ...h, ...part } : h)));
  const wrong = hours.some((h) => !h.start || !h.end || h.start >= h.end);
  return (
    <>
      <ul className="divide-y">
        {WEEK.map(({ value: day, label }) => {
          const open = hours.find((h) => h.day === day);
          return (
            <li key={day} className="flex min-h-14 flex-wrap items-center gap-3 py-2">
              <label className="flex w-36 items-center gap-3 font-medium">
                <input type="checkbox" checked={Boolean(open)} onChange={(e) => setHours((list) => (e.target.checked ? [...list, { day, start: "08:00", end: "21:00" }] : list.filter((h) => h.day !== day)))} className="size-4.5 accent-primary" />
                {label}
              </label>
              {open ? (
                <span className="flex items-center gap-2">
                  <Input type="time" aria-label={`${label} opens`} value={open.start} onChange={(e) => edit(day, { start: e.target.value })} className="w-32" />
                  to
                  <Input type="time" aria-label={`${label} closes`} value={open.end} aria-invalid={open.start >= open.end || undefined} onChange={(e) => edit(day, { end: e.target.value })} className="w-32" />
                </span>
              ) : (
                <span className="text-muted-foreground">Closed</span>
              )}
            </li>
          );
        })}
      </ul>
      {wrong && <p className="mt-2 text-sm text-destructive">Closing time must be after opening time.</p>}
      <fieldset className="mt-6">
        <legend className="mb-2 font-semibold text-foreground">Services this hospital has</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2">
          {FACILITIES.map(({ value, label }) => (
            <label key={value} className="flex min-h-9 items-center gap-3">
              <input type="checkbox" checked={facilities.includes(value)} onChange={(e) => setFacilities((list) => (e.target.checked ? [...list, value] : list.filter((f) => f !== value)))} className="size-4.5 accent-primary" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <Button className="mt-5" disabled={wrong || save.isPending} onClick={() => save.mutate({ workingHours: hours, facilities })}>
        {save.isPending ? "Saving…" : "Save hours and services"}
      </Button>
    </>
  );
}

/** Each part of the page saves on its own, so the rest is sent as it was. */
function useSave(hospital: Hospital) {
  return useAction((part: object) => {
    const { name, tagline, phone, emergencyPhone, email, address, visitingHours, workingHours, facilities, about, mission, accreditations, invoicePrefix, invoiceNote, paperSize } = hospital;
    return settingService.save({ name, tagline, phone, emergencyPhone, email, address, visitingHours, workingHours, facilities, about, mission, accreditations, invoicePrefix, invoiceNote, paperSize, ...part });
  });
}

function SettingsForms({ hospital }: { hospital: Hospital }) {
  const save = useSave(hospital);
  const form = (fields: FieldConfig[], submitLabel: string) => <RecordForm fields={fields} initial={hospital} submitLabel={submitLabel} pending={save.isPending} error={save.error} onSubmit={save.mutate} />;
  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
      <div className="grid gap-6">
        <Panel title="Hospital">
          <LogoField version={hospital.logoVersion} />
          {form(identity, "Save hospital")}
        </Panel>
        <Panel title="Bills" description="The paper size is also used for prescription PDFs.">
          {form(invoice, "Save bill format")}
        </Panel>
      </div>
      <div className="grid gap-6">
        <Panel title="Opening hours and services" description="For the website. Doctors keep their own schedules.">
          <HoursForm hospital={hospital} save={save} />
        </Panel>
        <Panel title="About page">{form(story, "Save about page")}</Panel>
      </div>
    </div>
  );
}

export function SettingsPage() {
  const query = useQuery({ queryKey: ["hospital"], queryFn: settingService.hospital });
  return (
    <>
      <PageHeader title="Settings" description="The hospital's own details, used across the system." />
      <QueryView query={query}>{(hospital) => <SettingsForms hospital={hospital} />}</QueryView>
    </>
  );
}
