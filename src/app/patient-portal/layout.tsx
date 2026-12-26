"use client";

import { AppShell } from "@/src/components/layout/AppShell";
import { AreaGate } from "@/src/components/layout/AreaGate";
import { StaffMotion } from "@/src/components/motion/StaffMotion";
import { PORTAL_NAV } from "@/src/lib/portal-navigation";

export default function PatientPortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <AreaGate area="patient">
      <StaffMotion>
        <AppShell root="/patient-portal" groups={[{ items: PORTAL_NAV }]}>
          {children}
        </AppShell>
      </StaffMotion>
    </AreaGate>
  );
}
