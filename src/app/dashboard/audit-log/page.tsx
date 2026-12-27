import type { Metadata } from "next";
import { AuditLogList } from "@/src/app/segments/AuditLogPageSegments/AuditLogList";

export const metadata: Metadata = { title: "Audit log" };

export default function Page() {
  return <AuditLogList />;
}
