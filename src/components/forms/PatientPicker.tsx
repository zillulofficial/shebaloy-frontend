"use client";

import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { patientService } from "@/src/apiservice/patientService";
import { Person } from "@/src/components/shared/Avatar";
import { useDebounce } from "@/src/hooks/useDebounce";

export type PickedPatient = { _id: string; name: string; patientNo: string };

/** Finds a patient by name, mobile number or patient number. */
export function PatientPicker({ value, onChange }: { value: PickedPatient | null; onChange: (patient: PickedPatient | null) => void }) {
  const [text, setText] = useState("");
  const search = useDebounce(text.trim());
  const { data, isFetching } = useQuery({ queryKey: ["patients", "pick", search], queryFn: () => patientService.list({ search, limit: 6 }), enabled: !value && search.length > 1 });

  if (value)
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl border bg-secondary/50 p-3">
        <Person name={value.name} detail={value.patientNo} />
        <Button type="button" variant="outline" size="sm" onClick={() => onChange(null)}>
          Change
        </Button>
      </div>
    );
  return (
    <div>
      <label className="grid gap-1.5 text-sm font-medium">
        Patient
        <span className="relative">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Name, mobile or patient number" className="pl-9" />
        </span>
      </label>
      {search.length > 1 && (
        <ul className="mt-2 divide-y overflow-hidden rounded-xl border">
          {data?.items.map((p) => (
            <li key={p._id}>
              <button type="button" onClick={() => onChange(p)} className="w-full p-3 text-left hover:bg-secondary">
                <Person name={p.name} detail={`${p.patientNo} · ${p.phone}`} />
              </button>
            </li>
          ))}
          {!data?.items.length && <li className="p-3 text-sm text-muted-foreground">{isFetching ? "Searching…" : "No patient found. Register them first."}</li>}
        </ul>
      )}
    </div>
  );
}
