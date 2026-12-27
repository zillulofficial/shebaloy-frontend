import type { Metadata } from "next";
import { Band, PageTop } from "@/src/app/segments/SitePageSegments/Band";
import { DepartmentGrid } from "@/src/app/segments/SitePageSegments/DepartmentGrid";
import { getDirectory } from "@/src/lib/site";

export const metadata: Metadata = { title: "Departments" };

export default async function Page() {
  const { departments } = await getDirectory();
  return (
    <>
      <PageTop title="Departments" text="Open a department to see what it does, its doctors and their days." />
      <Band>
        <DepartmentGrid departments={departments} />
      </Band>
    </>
  );
}
