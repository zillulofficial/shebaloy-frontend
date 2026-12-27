import { Ban, Check, CircleDashed, Clock, HeartPulse, TestTube, TriangleAlert, Undo2, UserCheck, UserX, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { label } from "@/src/lib/format";
import type { AppointmentStatus, LabFlag, LabStatus } from "@/src/types/care.types";
import type { InvoiceStatus } from "@/src/types/office.types";

export type Status = AppointmentStatus | LabStatus | LabFlag | InvoiceStatus | "active" | "inactive";
type Look = { icon: LucideIcon; tone: string; text?: string };

const good = "bg-good-soft text-good";
const wait = "bg-amber-soft text-amber";
const info = "bg-info-soft text-info";
const bad = "bg-bad-soft text-destructive";
const quiet = "bg-muted text-muted-foreground";

// Always an icon and a word, so the meaning never depends on colour alone
const LOOKS: Record<Status, Look> = {
  requested: { icon: Clock, tone: wait, text: "Waiting" },
  confirmed: { icon: Check, tone: info },
  checked_in: { icon: UserCheck, tone: "bg-mint/25 text-deep" },
  in_consultation: { icon: HeartPulse, tone: "bg-primary text-primary-foreground", text: "With doctor" },
  completed: { icon: Check, tone: good },
  cancelled: { icon: Ban, tone: quiet },
  no_show: { icon: UserX, tone: bad, text: "Did not come" },
  sample_collected: { icon: TestTube, tone: info },
  unpaid: { icon: CircleDashed, tone: wait },
  partial: { icon: Clock, tone: wait, text: "Part paid" },
  paid: { icon: Check, tone: good },
  refunded: { icon: Undo2, tone: quiet },
  void: { icon: Ban, tone: quiet },
  normal: { icon: Check, tone: good },
  low: { icon: TriangleAlert, tone: wait },
  high: { icon: TriangleAlert, tone: bad },
  abnormal: { icon: TriangleAlert, tone: bad },
  active: { icon: Check, tone: good },
  inactive: { icon: Ban, tone: quiet },
};

export const statusText = (status: Status) => LOOKS[status].text ?? label(status);

export function StatusBadge({ status }: { status: Status }) {
  const { icon: Icon, tone } = LOOKS[status];
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-sm font-semibold whitespace-nowrap transition-colors duration-quick", tone)}>
      <Icon className="size-3.5" aria-hidden />
      {statusText(status)}
    </span>
  );
}
