"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useHospital } from "@/src/hooks/useHospital";
import { saveFile } from "@/src/lib/csv";
import type { Hospital } from "@/src/types/setting.types";

type Props = { name: string; make: (hospital: Hospital) => Promise<Blob>; className?: string };

/** Makes the PDF in the browser, with the hospital's own logo and paper size. */
export function PdfButton({ name, make, className }: Props) {
  const hospital = useHospital();
  const [busy, setBusy] = useState(false);
  const download = async () => {
    if (!hospital) return;
    setBusy(true);
    try {
      saveFile(await make(hospital), `${name}.pdf`);
    } catch {
      toast.error("The PDF could not be made. Use Print instead.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Button className={className} disabled={!hospital || busy} onClick={download}>
      <Download /> {busy ? "Making the PDF…" : "Download PDF"}
    </Button>
  );
}
