"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo } from "react";
import { authService } from "@/src/apiservice/authService";
import type { Permission, SessionUser } from "@/src/types/auth.types";

type Auth = {
  user: SessionUser | null;
  loading: boolean;
  can: (...permissions: Permission[]) => boolean;
  setUser: (user: SessionUser) => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);
export const homeOf = (user: SessionUser) => (user.role === "patient" ? "/patient-portal" : "/dashboard");

/** Loads the signed-in user, and keeps staff and patients in their own area. */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const client = useQueryClient();
  const router = useRouter();
  const path = usePathname();
  const { data, isPending } = useQuery({ queryKey: ["me"], queryFn: authService.me, staleTime: 60_000, refetchOnWindowFocus: true });
  const user = data ?? null;

  const inStaffArea = path.startsWith("/dashboard");
  const inPortal = path.startsWith("/patient-portal");
  useEffect(() => {
    if (isPending || (!inStaffArea && !inPortal)) return;
    // Keeps the query too: the public page links to a doctor and time that way
    if (!user) router.replace(`/login?next=${encodeURIComponent(path + window.location.search)}`);
    else if (user.mustChangePassword) router.replace("/new-password");
    else if (inStaffArea === (user.role === "patient")) router.replace(homeOf(user));
  }, [isPending, user, inStaffArea, inPortal, path, router]);

  const value = useMemo<Auth>(
    () => ({
      user,
      loading: isPending,
      can: (...permissions) => Boolean(user && permissions.some((p) => user.permissions.includes(p))),
      setUser: (next) => {
        // Another person may have used this browser before, so start with nothing remembered
        client.clear();
        client.setQueryData(["me"], next);
      },
      signOut: async () => {
        await authService.logout().catch(() => undefined);
        client.clear();
        // A full page load, so nothing of this person stays in memory on a shared computer
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/login");
      },
    }),
    [user, isPending, client],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error("useAuth needs AuthProvider");
  return auth;
}
