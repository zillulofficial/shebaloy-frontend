"use client";

import { useQuery } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { departmentService } from "@/src/apiservice/departmentService";
import type { FieldConfig } from "@/src/components/forms/Field";
import { FormDialog } from "@/src/components/forms/FormDialog";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { EmptyState, QueryView } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { useAction } from "@/src/hooks/useAction";
import { DEPARTMENT_ICONS, departmentIcon } from "@/src/lib/departmentIcons";
import { label } from "@/src/lib/format";
import type { Department } from "@/src/types/people.types";

const fields: FieldConfig[] = [
  { name: "name", label: "Name", required: true },
  { name: "code", label: "Short code", required: true, placeholder: "CARD", hint: "2 to 6 letters." },
  { name: "icon", label: "Icon", type: "select", required: true, wide: true, options: Object.keys(DEPARTMENT_ICONS).map((k) => ({ value: k, label: label(k.replaceAll("-", " ")) })) },
  { name: "description", label: "Description, for the public page", type: "textarea" },
  { name: "services", label: "What the department does", type: "textarea", hint: "For the public page, one per line." },
  { name: "commonTests", label: "Common tests", type: "textarea", hint: "One per line. A test with the same name in Lab test prices shows its price." },
  { name: "isActive", label: "Open for appointments", type: "checkbox" },
];

export function DepartmentList() {
  const [open, setOpen] = useState<{ department?: Department } | null>(null);
  const query = useQuery({ queryKey: ["departments"], queryFn: departmentService.list });
  const close = () => setOpen(null);
  const create = useAction(departmentService.create, close);
  const update = useAction(({ id, input }: { id: string; input: object }) => departmentService.update(id, input), close);
  const department = open?.department;
  return (
    <>
      <PageHeader title="Departments">
        <Button onClick={() => setOpen({})}>
          <Plus /> Add department
        </Button>
      </PageHeader>
      <QueryView query={query}>
        {(items) =>
          items.length ? (
            <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {items.map((d) => {
                const Icon = departmentIcon(d.icon);
                return (
                  <li key={d._id} className="flex flex-col rounded-2xl border bg-card shadow-card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <Icon className="size-7 text-primary" aria-hidden />
                        <div>
                          <h2 className="text-lg leading-tight font-semibold text-foreground">{d.name}</h2>
                          <p className="text-sm text-muted-foreground">
                            {d.code}, {d.doctors} {d.doctors === 1 ? "doctor" : "doctors"}
                          </p>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon-sm" aria-label={`Edit ${d.name}`} onClick={() => setOpen({ department: d })}>
                        <Pencil />
                      </Button>
                    </div>
                    <p className="mt-3 text-muted-foreground">{d.description}</p>
                    {!d.isActive && <div className="mt-3"><StatusBadge status="inactive" /></div>}
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState title="No departments yet" text="Add one first. Doctors belong to a department." />
          )
        }
      </QueryView>
      {open && <FormDialog open onClose={close} title={department ? "Edit department" : "Add department"} fields={fields} initial={department ?? { icon: "stethoscope", isActive: true }} submitLabel={department ? "Save changes" : "Add department"} pending={create.isPending || update.isPending} error={department ? update.error : create.error} onSubmit={(input) => (department ? update.mutate({ id: department._id, input }) : create.mutate(input))} />}
    </>
  );
}
