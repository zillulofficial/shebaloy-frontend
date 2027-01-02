"use client";

import { Copy, Printer } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PdfButton } from "@/src/components/shared/PdfButton";
import { useHospital } from "@/src/hooks/useHospital";
import type { AccountAccess } from "@/src/types/auth.types";

/** Shows a temporary password once. It can't be read again later. */
export function AccessDialog({ access, note, onClose }: { access: Partial<AccountAccess> | null; note?: string; onClose: () => void }) {
  const hospital = useHospital();
  const print = async () => {
    if (!access || !hospital) return;
    try {
      const { accessSlipPdf, printPdf } = await import("@/src/lib/pdf/accounts");
      printPdf(await accessSlipPdf(access, hospital));
    } catch {
      toast.error("Printing did not work. Please write it down.");
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText([access?.username && `Username: ${access.username}`, `Mobile number: ${access?.phone}`, `Temporary password: ${access?.temporaryPassword}`].filter(Boolean).join("\n"));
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
          <DialogDescription>{note ?? "Give these to the person now."} The password is shown only once, and they choose their own at the first sign-in.</DialogDescription>
        </DialogHeader>
        <dl className="grid gap-3 rounded-xl bg-secondary p-4">
          {access?.name && (
            <div>
              <dt className="text-sm text-muted-foreground">Name</dt>
              <dd className="font-semibold">{access.name}</dd>
            </div>
          )}
          {access?.username && (
            <div>
              <dt className="text-sm text-muted-foreground">Username</dt>
              <dd className="font-semibold break-all">{access.username}</dd>
            </div>
          )}
          <div>
            <dt className="text-sm text-muted-foreground">Mobile number</dt>
            <dd className="font-semibold tabular-nums">{access?.phone}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted-foreground">Temporary password</dt>
            <dd className="font-mono text-lg font-semibold">{access?.temporaryPassword}</dd>
          </div>
        </dl>
        <div className="grid grid-cols-2 gap-2">
          <Button onClick={print} disabled={!hospital}>
            <Printer /> Print slip
          </Button>
          <Button variant="outline" onClick={copy}>
            <Copy /> Copy
          </Button>
          {access && <PdfButton className="col-span-2" name="login-slip" make={async (h) => (await import("@/src/lib/pdf/accounts")).accessSlipPdf(access, h)} />}
        </div>
      </DialogContent>
    </Dialog>
  );
}
