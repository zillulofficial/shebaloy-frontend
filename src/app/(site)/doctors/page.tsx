import type { Metadata } from "next";
import { Band, PageTop } from "@/src/app/segments/SitePageSegments/Band";
import { DoctorSearch } from "@/src/app/segments/SitePageSegments/DoctorSearch";
import { first, getDirectory } from "@/src/lib/site";

export const metadata: Metadata = { title: "Doctors" };

export default async function Page({ searchParams }: PageProps<"/doctors">) {
  const { search, department } = await searchParams;
  const start = { search: first(search), department: first(department) };
  return (
    <>
      <PageTop title="Doctors" text="Filter by department, day and fee, then book a free time." />
      <Band>
        <DoctorSearch key={`${start.search}/${start.department}`} directory={await getDirectory()} start={start} />
      </Band>
    </>
  );
}
