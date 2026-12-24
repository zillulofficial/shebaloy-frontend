"use client";

import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Access } from "@/src/types/common.types";

/** Shows a temporary password once. It can't be read again later. */
export function AccessDialog({ access, onClose }: { access: Access | null; onClose: () => void }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`Mobile number: ${access?.phone}\nTemporary password: ${access?.temporaryPassword}`);
      toast.success("Copied");
    } catch {
      toast.error("Copying is blocked here. Please write it down.");
    }
  };
  return (
    <Dialog open={Boolean(access?.temporaryPassword)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Login ready</DialogTitle>
          <DialogDescription>Give these to the person now. The password is shown only once, and they choose their own at the first sign-in.</DialogDescription>
        </DialogHeader>
        <dl className="grid gap-3 rounded-xl bg-secondary p-4">
          <div>
            <dt className="text-sm text-muted-foreground">Mobile number</dt>
            <dd className="font-semibold tabular-nums">{access?.phone}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Temporary password</dt>
            <dd className="font-mono text-lg font-semibold">{access?.temporaryPassword}</dd>
          </div>
        </dl>
        <Button onClick={copy}>
          <Copy /> Copy both
        </Button>
      </DialogContent>
    </Dialog>
  );
}
