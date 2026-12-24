"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RecordForm } from "./RecordForm";

type Props = Omit<React.ComponentProps<typeof RecordForm>, "footer"> & { open: boolean; onClose: () => void; title: string; description?: string };

export function FormDialog({ open, onClose, title, description, ...form }: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <RecordForm
          {...form}
          footer={(submit) => (
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={onClose}>
                Go back
              </Button>
              {submit}
            </DialogFooter>
          )}
        />
      </DialogContent>
    </Dialog>
  );
}
