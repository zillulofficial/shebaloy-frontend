import type { Metadata } from "next";
import { DoctorList } from "@/src/app/segments/DoctorPageSegments/DoctorList";

export const metadata: Metadata = { title: "Doctors" };

export default async function Page({ searchParams }: PageProps<"/dashboard/doctors">) {
  const { search } = await searchParams;
  return <DoctorList key={String(search)} search={typeof search === "string" ? search : undefined} />;
}
