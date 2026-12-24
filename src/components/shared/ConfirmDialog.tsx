"use client";

import { useState } from "react";
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  text: string;
  action: string;
  destructive?: boolean;
  /** Asks for a reason, and passes it on. */
  reason?: { label: string; required?: boolean };
  pending?: boolean;
  onConfirm: (reason: string) => void;
};

export function ConfirmDialog({ open, onClose, title, text, action, destructive, reason, pending, onConfirm }: Props) {
  const [value, setValue] = useState("");
  return (
    <AlertDialog open={open} onOpenChange={(next) => !next && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{text}</AlertDialogDescription>
        </AlertDialogHeader>
        {reason && (
          <label className="grid gap-1.5 text-sm font-medium">
            {reason.label}
            <Textarea value={value} maxLength={200} onChange={(e) => setValue(e.target.value)} />
          </label>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel>Go back</AlertDialogCancel>
          <Button variant={destructive ? "destructive" : "default"} disabled={pending || (reason?.required && !value.trim())} onClick={() => onConfirm(value.trim())}>
            {pending ? "Working…" : action}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
