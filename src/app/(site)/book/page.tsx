import type { Metadata } from "next";
import { Band, PageTop } from "@/src/app/segments/SitePageSegments/Band";
import { BookingSteps } from "@/src/app/segments/SitePageSegments/BookingSteps";
import { first, getDirectory } from "@/src/lib/site";

export const metadata: Metadata = { title: "Book an appointment" };

export default async function Page({ searchParams }: PageProps<"/book">) {
  const { doctor, department } = await searchParams;
  const start = { doctorId: first(doctor), departmentCode: first(department) };
  return (
    <>
      <PageTop slim title="Book an appointment" />
      <Band slim>
        <BookingSteps key={`${start.doctorId}/${start.departmentCode}`} directory={await getDirectory()} start={start} />
      </Band>
    </>
  );
}
