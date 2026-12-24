"use client";

import { ImagePlus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";

type Props = {
  /** "logo" or "photo", used in the button texts. */
  kind: string;
  has: boolean;
  pending: boolean;
  /** Changes the picture before it is sent, for example to make it smaller. */
  prepare?: (file: File) => Promise<Blob>;
  onSave: (picture: Blob) => void;
  onRemove: () => void;
  /** The picture as it is now. */
  children: React.ReactNode;
};

export function PictureField({ kind, has, pending, prepare, onSave, onRemove, children }: Props) {
  const [preparing, setPreparing] = useState(false);
  const choose = async (file?: File) => {
    if (!file) return;
    setPreparing(true);
    try {
      const picture = prepare ? await prepare(file) : file;
      if (picture.size > 1024 * 1024) toast.error("Use a PNG or JPG picture up to 1 MB.");
      else onSave(picture);
    } catch {
      toast.error("This picture can't be opened. Use a PNG or JPG.");
    } finally {
      setPreparing(false);
    }
  };
  return (
    <div className="mb-5 flex flex-wrap items-center gap-4 rounded-lg bg-muted p-4">
      {children}
      <div className="ml-auto flex flex-wrap gap-2">
        <label className={buttonVariants({ variant: "outline", size: "sm", className: "cursor-pointer focus-within:ring-3 focus-within:ring-ring/50" })}>
          <ImagePlus /> {pending || preparing ? "Saving…" : `${has ? "Change" : "Upload"} ${kind}`}
          <input
            type="file"
            accept="image/png,image/jpeg"
            disabled={pending || preparing}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              void choose(file);
            }}
          />
        </label>
        {has && (
          <Button variant="ghost" size="sm" disabled={pending} onClick={onRemove}>
            <Trash2 /> Remove
          </Button>
        )}
      </div>
    </div>
  );
}
