"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { doctorService } from "@/src/apiservice/doctorService";
import { Person } from "@/src/components/shared/Avatar";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { EmptyState, QueryView } from "@/src/components/shared/States";
import { doctorPhoto } from "@/src/lib/photo";
import { workingDays } from "@/src/lib/schedule";
import { ScheduleEditor } from "./ScheduleEditor";

export function SchedulePage({ doctorId = "" }: { doctorId?: string }) {
  const [chosen, setChosen] = useState(doctorId);
  const query = useQuery({ queryKey: ["doctors", "schedules"], queryFn: () => doctorService.list({ active: "true", limit: 100 }) });
  return (
    <>
      <PageHeader title="Doctor schedules" description="Patients can only book inside these hours." />
      <QueryView query={query}>
        {({ items }) => {
          const doctor = items.find((d) => d._id === chosen) ?? items[0];
          if (!doctor) return <EmptyState title="No doctors yet" text="An administrator adds doctors first." />;
          return (
            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[18rem_minmax(0,1fr)]">
              <ul className="max-h-80 space-y-1 overflow-y-auto rounded-2xl border bg-card shadow-card p-2 lg:max-h-none">
                {items.map((d) => (
                  <li key={d._id}>
                    <button type="button" aria-pressed={d._id === doctor._id} onClick={() => setChosen(d._id)} className={cn("w-full rounded-xl p-2.5 text-left transition-colors", d._id === doctor._id ? "bg-secondary" : "hover:bg-muted")}>
                      <Person name={d.name} photo={d.isActive ? doctorPhoto(d) : undefined} detail={workingDays(d.weeklySchedule)} />
                    </button>
                  </li>
                ))}
              </ul>
              <ScheduleEditor key={doctor._id} doctor={doctor} />
            </div>
          );
        }}
      </QueryView>
    </>
  );
}
