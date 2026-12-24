import { get, put, remove } from "@/src/lib/api";
import type { Permission, Role } from "@/src/types/auth.types";
import type { Hospital, RoleAccess } from "@/src/types/setting.types";

export const settingService = {
  hospital: () => get<Hospital>("/public/hospital"),
  save: (input: object) => put<Hospital>("/settings", input),
  saveLogo: (file: File) => put<{ logoVersion: number }>("/settings/logo", file, { headers: { "Content-Type": "application/octet-stream" } }),
  removeLogo: () => remove<null>("/settings/logo"),
  roles: () => get<RoleAccess[]>("/roles"),
  saveRole: ({ key, permissions }: { key: Role; permissions: Permission[] }) => put<RoleAccess[]>(`/roles/${key}`, { permissions }),
};
