"use client";

import { FileUp, Upload } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { careService } from "@/src/apiservice/careService";
import { useAction } from "@/src/hooks/useAction";

const MAX = 4 * 1024 * 1024;

export function UploadReport({ patientId }: { patientId: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [over, setOver] = useState(false);
  const [progress, setProgress] = useState(0);
  const upload = useAction((input: { title: string; file: File }) => careService.uploadReport(patientId, input.title, input.file, setProgress), () => {
    setOpen(false);
    setTitle("");
    setFile(null);
  });
  const wrongType = file !== null && !/\.(pdf|jpe?g|png)$/i.test(file.name);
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
            <DialogDescription>The patient can open it too.</DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              setProgress(0);
              if (file) upload.mutate({ title: title.trim(), file });
            }}
          >
            <label className="grid gap-1.5 text-sm font-medium">
              Title
              <Input required maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Chest X-ray, December" />
            </label>
            <label
              onDragOver={(e) => {
                e.preventDefault();
                setOver(true);
              }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setOver(false);
                if (!upload.isPending) setFile(e.dataTransfer.files[0] ?? null);
              }}
              className={cn("relative isolate grid cursor-pointer justify-items-center gap-1 overflow-hidden rounded-2xl border-2 border-dashed px-4 py-8 text-center transition-colors duration-quick focus-within:border-primary hover:border-primary", over ? "border-primary bg-secondary" : "border-input bg-background")}
            >
              {upload.isPending && <span role="progressbar" aria-label="Upload" aria-valuenow={Math.round(progress * 100)} className="absolute inset-0 -z-10 origin-left bg-mint/40 transition-transform duration-quick" style={{ transform: `scaleX(${progress})` }} />}
              <FileUp className="size-9 fill-primary/15 text-primary" aria-hidden />
              <span className="mt-1 max-w-full text-base font-semibold break-words">{file ? file.name : "Drop the report here, or choose a file"}</span>
              <span className="text-sm text-muted-foreground">{file ? `${(file.size / 1024 / 1024).toFixed(1)} MB. Choose again to change it.` : "PDF, JPG or PNG, up to 4 MB"}</span>
              <input type="file" aria-label="File" accept=".pdf,.jpg,.jpeg,.png" disabled={upload.isPending} onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="absolute inset-0 cursor-pointer opacity-0" />
            </label>
            {(tooLarge || wrongType) && <p role="alert" className="text-destructive">{tooLarge ? "This file is larger than 4 MB." : "This file is not a PDF, JPG or PNG."}</p>}
            <Button type="submit" disabled={!file || tooLarge || wrongType || !title.trim() || upload.isPending}>
              {upload.isPending ? `Uploading ${Math.round(progress * 100)}%` : "Upload report"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
