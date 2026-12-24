"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { labService } from "@/src/apiservice/labService";
import { Select } from "@/src/components/forms/Field";
import { useAction } from "@/src/hooks/useAction";
import type { LabFlag, LabOrder } from "@/src/types/care.types";

const FLAGS = [{ value: "normal", label: "Normal" }, { value: "low", label: "Low" }, { value: "high", label: "High" }, { value: "abnormal", label: "Abnormal" }];

export function ResultForm({ order, onClose }: { order: LabOrder; onClose: () => void }) {
  const [results, setResults] = useState(order.tests.map((t) => ({ testId: t.testId, value: "", flag: "normal" as LabFlag })));
  const [remarks, setRemarks] = useState("");
  const save = useAction((input: Parameters<typeof labService.saveResults>[1]) => labService.saveResults(order._id, input), onClose);
  const edit = (testId: string, part: object) => setResults((list) => list.map((r) => (r.testId === testId ? { ...r, ...part } : r)));
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Results for {order.patientId.name}</DialogTitle>
          <DialogDescription>{order.orderNo}. Check them well: once sent, the doctor and the patient see them and they can&apos;t be changed.</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate({ results, ...(remarks.trim() && { remarks: remarks.trim() }) });
          }}
        >
          {order.tests.map((t, i) => (
            <fieldset key={t.testId} className="rounded-xl border p-4">
              <legend className="px-1 font-semibold">{t.name}</legend>
              {t.referenceRange && <p className="mb-2 text-sm text-muted-foreground">Usual range {t.referenceRange} {t.unit}</p>}
              <div className="flex flex-wrap gap-2">
                <Input required maxLength={120} aria-label={`Result of ${t.name}`} placeholder={t.unit ? `Result in ${t.unit}` : "Result"} value={results[i]?.value} onChange={(e) => edit(t.testId, { value: e.target.value })} className="min-w-40 flex-1" />
                <Select aria-label={`Meaning of ${t.name}`} options={FLAGS} value={results[i]?.flag} onChange={(e) => edit(t.testId, { flag: e.target.value })} className="w-32" />
              </div>
            </fieldset>
          ))}
          <label className="grid gap-1.5 text-sm font-medium">
            <span>Remarks <span className="font-normal text-muted-foreground">(optional)</span></span>
            <Textarea maxLength={500} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
          </label>
          <Button type="submit" disabled={save.isPending}>
            {save.isPending ? "Sending…" : "Send results"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
