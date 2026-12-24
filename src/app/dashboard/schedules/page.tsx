import type { Metadata } from "next";
import { SchedulePage } from "@/src/app/segments/SchedulePageSegments/SchedulePage";

export const metadata: Metadata = { title: "Doctor schedules" };

export default async function Page({ searchParams }: PageProps<"/dashboard/schedules">) {
  const { doctor } = await searchParams;
  return <SchedulePage key={String(doctor)} doctorId={typeof doctor === "string" ? doctor : undefined} />;
}
