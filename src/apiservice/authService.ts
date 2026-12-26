import { get, post, statusOf } from "@/src/lib/api";
import type { Channel, CodePurpose, RegisterInput, SessionUser } from "@/src/types/auth.types";

export const authService = {
  /** null when nobody is signed in */
  me: () =>
    get<SessionUser>("/auth/me").catch((error) => {
      if (statusOf(error) === 401) return null;
      throw error;
    }),
  login: (input: { identifier: string; password: string; remember: boolean }) => post<SessionUser>("/auth/login", input),
  /** Asks for an account. An administrator approves it first. */
  register: (input: RegisterInput) => post<null>("/auth/register", input),
  channels: () => get<Record<Channel, boolean>>("/auth/channels"),
  sendCode: (input: { purpose: CodePurpose; identifier: string; channel: Channel }) => post<null>("/auth/code", input),
  verifyCode: (input: { purpose: CodePurpose; identifier: string; code: string }) => post<{ ticket: string }>("/auth/code/verify", input),
  setup: (input: { ticket: string; username: string; password: string }) => post<SessionUser>("/auth/setup", input),
  reset: (input: { ticket: string; password: string }) => post<SessionUser>("/auth/reset", input),
  logout: () => post<null>("/auth/logout"),
  changePassword: (input: { currentPassword: string; newPassword: string; username?: string }) => post<SessionUser>("/auth/change-password", input),
};
