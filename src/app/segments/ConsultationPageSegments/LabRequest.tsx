"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { labService } from "@/src/apiservice/labService";
import { useAction } from "@/src/hooks/useAction";
import { money } from "@/src/lib/format";

export function LabRequest({ appointmentId }: { appointmentId: string }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [instructions, setInstructions] = useState("");
  const { data = [] } = useQuery({ queryKey: ["lab-tests"], queryFn: labService.tests });
  const send = useAction(labService.order, () => {
    setChosen([]);
    setInstructions("");
  });
  const tests = data.filter((t) => t.isActive);
  const total = tests.filter((t) => chosen.includes(t._id)).reduce((sum, t) => sum + t.price, 0);
  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        {tests.map((t) => (
          <label key={t._id} className="cursor-pointer rounded-full border border-input px-3 py-2 text-sm font-medium transition-colors has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
            <input type="checkbox" className="sr-only" checked={chosen.includes(t._id)} onChange={(e) => setChosen((list) => (e.target.checked ? [...list, t._id] : list.filter((x) => x !== t._id)))} />
            {t.name}
          </label>
        ))}
      </div>
      {chosen.length > 0 && (
        <>
          <Input aria-label="Note for the laboratory" placeholder="Note for the laboratory, like fasting" maxLength={300} value={instructions} onChange={(e) => setInstructions(e.target.value)} />
          <Button variant="secondary" disabled={send.isPending} onClick={() => send.mutate({ appointmentId, testIds: chosen, ...(instructions.trim() && { instructions: instructions.trim() }) })}>
            {send.isPending ? "Sending…" : `Send ${chosen.length} to the laboratory, ${money(total)}`}
          </Button>
        </>
      )}
    </div>
  );
}
