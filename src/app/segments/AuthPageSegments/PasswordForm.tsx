"use client";

import { authService } from "@/src/apiservice/authService";
import type { FieldConfig } from "@/src/components/forms/Field";
import { RecordForm } from "@/src/components/forms/RecordForm";
import { useAction } from "@/src/hooks/useAction";
import type { SessionUser } from "@/src/types/auth.types";

const fields: FieldConfig[] = [
  { name: "currentPassword", label: "Current password", type: "password", required: true, wide: true, autoComplete: "current-password" },
  { name: "newPassword", label: "New password", type: "password", required: true, wide: true, hint: "At least 8 characters, with a letter and a number.", autoComplete: "new-password" },
];

export function PasswordForm({ onDone }: { onDone?: (user: SessionUser) => void }) {
  const change = useAction(authService.changePassword, onDone);
  // The key empties the form after a change
  return <RecordForm key={change.submittedAt && change.isSuccess ? change.submittedAt : 0} fields={fields} submitLabel="Change password" pending={change.isPending} error={change.error} onSubmit={(v) => change.mutate(v as { currentPassword: string; newPassword: string })} />;
}
