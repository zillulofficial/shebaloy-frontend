"use client";

import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Medicine } from "@/src/types/care.types";

const FREQUENCIES = ["Once a day", "Twice a day", "Three times a day", "Four times a day", "At night", "When needed"];
const TIMING = ["After food", "Before food", "With food", "Before sleep"];

export function MedicineRows({ medicines, onChange }: { medicines: Medicine[]; onChange: (medicines: Medicine[]) => void }) {
  const edit = (index: number, part: Partial<Medicine>) => onChange(medicines.map((m, i) => (i === index ? { ...m, ...part } : m)));
  const cell = (index: number, key: keyof Medicine, label: string, placeholder: string, list?: string) => (
    <label className="grid min-w-0 gap-1 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <Input value={medicines[index]?.[key] ?? ""} placeholder={placeholder} list={list} maxLength={60} onChange={(e) => edit(index, { [key]: e.target.value })} />
    </label>
  );
  return (
    <div className="space-y-3">
      <datalist id="frequencies">{FREQUENCIES.map((f) => <option key={f} value={f} />)}</datalist>
      <datalist id="timing">{TIMING.map((f) => <option key={f} value={f} />)}</datalist>
      {medicines.map((m, i) => (
        <fieldset key={i} className="rounded-xl border p-4">
          <legend className="sr-only">Medicine {i + 1}</legend>
          <div className="flex gap-2">
            <Input aria-label="Medicine and strength" placeholder="Medicine and strength, like Paracetamol 500 mg" value={m.name} maxLength={100} onChange={(e) => edit(i, { name: e.target.value })} className="font-semibold" />
            <Button variant="ghost" size="icon" aria-label={`Remove medicine ${i + 1}`} onClick={() => onChange(medicines.filter((_, x) => x !== i))}>
              <X />
            </Button>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {cell(i, "dose", "Dose", "1 tablet")}
            {cell(i, "frequency", "How often", "Twice a day", "frequencies")}
            {cell(i, "duration", "For how long", "7 days")}
            {cell(i, "instructions", "When", "After food", "timing")}
          </div>
        </fieldset>
      ))}
      <Button variant="outline" onClick={() => onChange([...medicines, { name: "" }])}>
        <Plus /> Add medicine
      </Button>
    </div>
  );
}
