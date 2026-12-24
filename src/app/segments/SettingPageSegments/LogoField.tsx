"use client";

import { settingService } from "@/src/apiservice/settingService";
import { PictureField } from "@/src/components/forms/PictureField";
import { Logo } from "@/src/components/shared/Logo";
import { useAction } from "@/src/hooks/useAction";

export function LogoField({ version }: { version?: number }) {
  const save = useAction(settingService.saveLogo);
  const remove = useAction(settingService.removeLogo);
  return (
    <PictureField kind="logo" has={Boolean(version)} pending={save.isPending || remove.isPending} onSave={save.mutate} onRemove={() => remove.mutate(undefined)}>
      <Logo />
    </PictureField>
  );
}
