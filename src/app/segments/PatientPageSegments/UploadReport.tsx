"use client";

import { Upload } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { careService } from "@/src/apiservice/careService";
import { useAction } from "@/src/hooks/useAction";

const MAX = 4 * 1024 * 1024;

export function UploadReport({ patientId }: { patientId: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const upload = useAction((input: { title: string; file: File }) => careService.uploadReport(patientId, input.title, input.file), () => {
    setOpen(false);
    setTitle("");
    setFile(null);
  });
  const tooLarge = file !== null && file.size > MAX;
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Upload /> Upload report
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload medical report</DialogTitle>
            <DialogDescription>PDF, JPG or PNG, up to 4 MB. The patient can open it too.</DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (file) upload.mutate({ title: title.trim(), file });
            }}
          >
            <label className="grid gap-1.5 text-sm font-medium">
              Title
              <Input required maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Chest X-ray, December" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              File
              <input required type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="rounded-lg border border-input p-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-1.5 file:font-medium" />
              {tooLarge && <span className="text-destructive">This file is larger than 4 MB.</span>}
            </label>
            <Button type="submit" disabled={!file || tooLarge || !title.trim() || upload.isPending}>
              {upload.isPending ? "Uploading…" : "Upload report"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
