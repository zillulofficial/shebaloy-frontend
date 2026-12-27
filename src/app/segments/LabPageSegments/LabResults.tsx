import { FlaskConical } from "lucide-react";
import { EmptyState } from "@/src/components/shared/States";
import { StatusBadge } from "@/src/components/shared/StatusBadge";
import { momentDate } from "@/src/lib/format";
import type { LabOrder } from "@/src/types/care.types";

/** Lab requests with their results, for doctors and patients. */
export function LabResults({ orders }: { orders: LabOrder[] }) {
  if (!orders.length) return <EmptyState icon={FlaskConical} title="No lab tests yet" text="Results appear here as soon as the laboratory finishes them." />;
  return (
    <ul className="space-y-4">
      {orders.map((o) => (
        <li key={o._id} className="overflow-hidden rounded-xl bg-background">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3">
            <p>
              <span className="font-semibold">{o.orderNo}</span>
              <span className="text-sm text-muted-foreground">, {momentDate(o.createdAt)}, asked by {o.doctorId.name}</span>
            </p>
            <StatusBadge status={o.status} />
          </div>
          <ul className="divide-y px-4">
            {o.tests.map((t) => {
              const result = o.results.find((r) => r.testId === t.testId);
              return (
                <li key={t.testId} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3">
                  <span>
                    <span className="block font-medium">{t.name}</span>
                    {t.referenceRange && <span className="text-sm text-muted-foreground">Usual range {t.referenceRange} {t.unit}</span>}
                  </span>
                  {result && (
                    <span className="flex items-center gap-3">
                      <span className="text-base font-semibold tabular-nums">{result.value} {t.unit}</span>
                      <StatusBadge status={result.flag} />
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
          {o.remarks && <p className="border-t px-4 py-3 text-sm">{o.remarks}</p>}
        </li>
      ))}
    </ul>
  );
}
