"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { settingService } from "@/src/apiservice/settingService";
import { Logo } from "@/src/components/shared/Logo";
import { useAction } from "@/src/hooks/useAction";

export function LogoField({ version }: { version?: number }) {
  const save = useAction(settingService.saveLogo);
  const remove = useAction(settingService.removeLogo);
  return (
    <div className="mb-5 flex flex-wrap items-center gap-4 rounded-lg bg-muted p-4">
      <Logo />
      <div className="ml-auto flex flex-wrap gap-2">
        <label className={buttonVariants({ variant: "outline", size: "sm", className: "cursor-pointer focus-within:ring-3 focus-within:ring-ring/50" })}>
          <ImagePlus /> {save.isPending ? "Uploading…" : version ? "Change logo" : "Upload logo"}
          <input
            type="file"
            accept="image/png,image/jpeg"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              if (file.size > 1024 * 1024) toast.error("Use a PNG or JPG picture up to 1 MB.");
              else save.mutate(file);
            }}
          />
        </label>
        {version && (
          <Button variant="ghost" size="sm" disabled={remove.isPending} onClick={() => remove.mutate(undefined)}>
            <Trash2 /> Remove
          </Button>
        )}
      </div>
    </div>
  );
}
