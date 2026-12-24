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
import type { AdminDashboard, DeskDashboard, DoctorDashboard, LabDashboard } from "@/src/types/office.types";
import { AdminHome } from "./AdminHome";
import { DoctorHome } from "./DoctorHome";
import { ReceptionHome } from "./ReceptionHome";

/** Each role lands on the work that is waiting for it. */
export function DashboardHome() {
  const { user } = useAuth();
  const query = useQuery({ queryKey: ["dashboard", user?.id], queryFn: () => reportService.dashboard<unknown>(), refetchInterval: 60_000 });
  if (!user) return null;
  const titles = { admin: "Hospital overview", doctor: "Your day", receptionist: "Front desk", lab_technician: "Laboratory", patient: "" };
  return (
    <>
      <PageHeader title={titles[user.role]}>
        <BookAppointmentButton />
      </PageHeader>
      <QueryView query={query}>
        {(data) => {
          if (user.role === "admin") return <AdminHome data={data as AdminDashboard} />;
          if (user.role === "doctor") return <DoctorHome data={data as DoctorDashboard} />;
          if (user.role === "receptionist") return <ReceptionHome data={data as DeskDashboard} />;
          const lab = data as LabDashboard;
          return (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <StatTile icon={Clock} label="Samples to collect" value={lab.requested} attention={lab.requested > 0} />
                <StatTile icon={TestTube} label="Results to enter" value={lab.collected} attention={lab.collected > 0} />
                <StatTile icon={CheckCheck} label="Finished" value={lab.completed} />
              </div>
              <LabOrders embedded />
            </div>
          );
        }}
      </QueryView>
    </>
  );
}
