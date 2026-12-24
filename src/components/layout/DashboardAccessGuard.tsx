"use client";

import { Lock } from "lucide-react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/src/app/provider/AuthProvider";
import { EmptyState } from "@/src/components/shared/States";
import { activeItem } from "@/src/lib/dashboard-navigation";

/** Hides pages this role can't use. The backend checks every request as well. */
export function DashboardAccessGuard({ children }: { children: React.ReactNode }) {
  const { can } = useAuth();
  const item = activeItem(usePathname());
  if (item?.needs && !can(...item.needs)) return <EmptyState icon={Lock} title="This page isn't part of your role" text="Ask an administrator if you need it." />;
  return children;
}
