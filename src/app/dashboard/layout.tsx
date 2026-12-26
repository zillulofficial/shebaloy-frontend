"use client";

import { useAuth } from "@/src/app/provider/AuthProvider";
import { AppShell } from "@/src/components/layout/AppShell";
import { AreaGate } from "@/src/components/layout/AreaGate";
import { DashboardAccessGuard } from "@/src/components/layout/DashboardAccessGuard";
import { StaffMotion } from "@/src/components/motion/StaffMotion";
import { DASHBOARD_NAV } from "@/src/lib/dashboard-navigation";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { can } = useAuth();
  const groups = DASHBOARD_NAV.map((g) => ({ ...g, items: g.items.filter((i) => !i.needs || can(...i.needs)) })).filter((g) => g.items.length);
  return (
    <AreaGate area="staff">
      <StaffMotion>
        <AppShell root="/dashboard" groups={groups}>
          <DashboardAccessGuard>{children}</DashboardAccessGuard>
        </AppShell>
      </StaffMotion>
    </AreaGate>
  );
}
