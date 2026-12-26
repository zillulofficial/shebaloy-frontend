"use client";

import { preload } from "react-dom";
import { AppShell } from "@/src/components/layout/AppShell";
import { AreaGate } from "@/src/components/layout/AreaGate";
import { StaffMotion } from "@/src/components/motion/StaffMotion";
import { PORTAL_NAV } from "@/src/lib/portal-navigation";

export default function PatientPortalLayout({ children }: { children: React.ReactNode }) {
  // Asked while the scripts still load, so the page opens sooner
  preload("/api/v1/auth/me", { as: "fetch", crossOrigin: "use-credentials" });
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
