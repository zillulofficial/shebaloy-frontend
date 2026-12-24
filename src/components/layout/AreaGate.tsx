"use client";

import { Logo } from "@/src/components/shared/Logo";
import { useAuth } from "@/src/app/provider/AuthProvider";

/** Waits for the session, so no page flashes before AuthProvider sends the person to the right place. */
export function AreaGate({ area, children }: { area: "staff" | "patient"; children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user || user.mustChangePassword || (user.role === "patient") !== (area === "patient"))
    return (
      <div className="grid min-h-dvh place-items-center" role="status" aria-label="Loading">
        <Logo className="animate-pulse" />
      </div>
    );
  return children;
}
