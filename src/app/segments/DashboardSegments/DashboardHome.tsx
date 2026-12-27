"use client";

import { useQuery } from "@tanstack/react-query";
import { CheckCheck, Clock, TestTube } from "lucide-react";
import { reportService } from "@/src/apiservice/reportService";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { BookAppointmentButton } from "@/src/app/segments/AppointmentPageSegments/BookAppointment";
import { LabOrders } from "@/src/app/segments/LabPageSegments/LabOrders";
import { PageHeader } from "@/src/components/shared/PageHeader";
import { StatTile } from "@/src/components/shared/StatTile";
import { QueryView } from "@/src/components/shared/States";
import { roleName } from "@/src/lib/options";
import type { Role } from "@/src/types/auth.types";
import { AdminHome } from "./AdminHome";
import { DeskHome } from "./DeskHome";
import { DoctorHome } from "./DoctorHome";

const TITLES: Partial<Record<Role, string>> = { super_admin: "Hospital overview", admin: "Hospital overview", doctor: "Your day", receptionist: "Front desk" };

/** Everyone lands on the work that is waiting for them. */
export function DashboardHome() {
  const { user } = useAuth();
  const query = useQuery({ queryKey: ["dashboard", user?.id], queryFn: reportService.dashboard, refetchInterval: 60_000 });
  if (!user) return null;
  return (
    <>
      <PageHeader title={TITLES[user.role] ?? roleName(user.role)}>
        <BookAppointmentButton />
      </PageHeader>
      <QueryView query={query}>
        {(data) => {
          if (data.kind === "overview") return <AdminHome data={data} />;
          if (data.kind === "doctor") return <DoctorHome data={data} />;
          if (data.kind === "desk") return <DeskHome data={data} />;
          return (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatTile icon={Clock} label="Samples to collect" value={data.requested} attention={data.requested > 0} />
                <StatTile icon={TestTube} label="Results to enter" value={data.collected} attention={data.collected > 0} />
                <StatTile icon={CheckCheck} label="Finished" value={data.completed} />
              </div>
              <LabOrders embedded />
            </div>
          );
        }}
      </QueryView>
    </>
  );
}
