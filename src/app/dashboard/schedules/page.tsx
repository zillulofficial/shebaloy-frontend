import type { Metadata } from "next";
import { SchedulePage } from "@/src/app/segments/SchedulePageSegments/SchedulePage";

export const metadata: Metadata = { title: "Doctor schedules" };

export default function Page() {
  return <SchedulePage />;
}
