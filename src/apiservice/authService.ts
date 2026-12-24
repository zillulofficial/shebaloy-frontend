import { get, post, statusOf } from "@/src/lib/api";
import type { RegisterInput, SessionUser } from "@/src/types/auth.types";

export const authService = {
  /** null when nobody is signed in */
  me: () =>
    get<SessionUser>("/auth/me").catch((error) => {
      if (statusOf(error) === 401) return null;
      throw error;
    }),
  login: (input: { identifier: string; password: string; remember: boolean }) => post<SessionUser>("/auth/login", input),
  register: (input: RegisterInput) => post<SessionUser>("/auth/register", input),
  logout: () => post<null>("/auth/logout"),
  changePassword: (input: { currentPassword: string; newPassword: string }) => post<SessionUser>("/auth/change-password", input),
};
