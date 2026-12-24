"use client";

import { useQuery } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { labService } from "@/src/apiservice/labService";
import type { FieldConfig } from "@/src/components/forms/Field";
import { FormDialog } from "@/src/components/forms/FormDialog";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { Panel } from "@/src/components/shared/Panel";
import { EmptyState, QueryView } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { useAction } from "@/src/hooks/useAction";
import { money } from "@/src/lib/format";
import type { LabTest } from "@/src/types/care.types";

const fields: FieldConfig[] = [
  { name: "name", label: "Test name", required: true },
  { name: "code", label: "Code", required: true, placeholder: "CBC" },
  { name: "category", label: "Group", required: true, placeholder: "Blood" },
  { name: "price", label: "Price (৳)", type: "money", required: true },
  { name: "unit", label: "Unit", placeholder: "mg/dL" },
  { name: "referenceRange", label: "Usual range", placeholder: "70 - 100" },
  { name: "isActive", label: "Doctors can ask for this test", type: "checkbox" },
];

export function LabTestList() {
  const [open, setOpen] = useState<{ test?: LabTest } | null>(null);
  const query = useQuery({ queryKey: ["lab-tests"], queryFn: labService.tests });
  const close = () => setOpen(null);
  const create = useAction(labService.createTest, close);
  const update = useAction(({ id, input }: { id: string; input: object }) => labService.updateTest(id, input), close);
  const test = open?.test;
  return (
    <>
      <PageHeader title="Lab test prices" description="A new price counts for new requests only.">
        <Button onClick={() => setOpen({})}>
          <Plus /> Add test
        </Button>
      </PageHeader>
      <QueryView query={query}>
        {(tests) =>
          tests.length ? (
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
              {[...new Set(tests.map((t) => t.category))].map((category) => (
                <Panel key={category} title={category}>
                  <ul className="divide-y">
                    {tests
                      .filter((t) => t.category === category)
                      .map((t) => (
                        <li key={t._id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                          <span className="min-w-0 flex-1">
                            <span className="block font-medium">{t.name}</span>
                            <span className="text-sm text-muted-foreground">{[t.code, t.referenceRange && `${t.referenceRange} ${t.unit ?? ""}`].filter(Boolean).join(", ")}</span>
                          </span>
                          {!t.isActive && <StatusBadge status="inactive" />}
                          <span className="font-semibold tabular-nums">{money(t.price)}</span>
                          <Button variant="ghost" size="icon-sm" aria-label={`Edit ${t.name}`} onClick={() => setOpen({ test: t })}>
                            <Pencil />
                          </Button>
                        </li>
                      ))}
                  </ul>
                </Panel>
              ))}
            </div>
          ) : (
            <EmptyState title="No lab tests yet" text="Add the tests your laboratory offers." />
          )
        }
      </QueryView>
      {open && <FormDialog open onClose={close} title={test ? "Edit test" : "Add test"} fields={fields} initial={test ?? { isActive: true }} submitLabel={test ? "Save changes" : "Add test"} pending={create.isPending || update.isPending} error={test ? update.error : create.error} onSubmit={(input) => (test ? update.mutate({ id: test._id, input }) : create.mutate(input))} />}
    </>
  );
}
