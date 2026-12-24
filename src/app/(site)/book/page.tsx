import type { Metadata } from "next";
import { DoctorFinder } from "@/src/app/segments/HomePageSegments/DoctorFinder";
import { Band, PageTop } from "@/src/app/segments/SitePageSegments/Band";
import { first, getDirectory } from "@/src/lib/site";

export const metadata: Metadata = { title: "Book an appointment" };

const NEXT = ["Sign in, or create an account with your mobile number.", "Check the time and send your booking.", "The front desk confirms it. You see that in your account.", "Pay the fee at the hospital."];

export default async function Page({ searchParams }: PageProps<"/book">) {
  const { doctor, department } = await searchParams;
  const start = { doctorId: first(doctor), departmentCode: first(department) };
  return (
    <>
      <PageTop title="Book an appointment" text="Choose a department, a doctor and a free time." />
      <Band>
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,3fr)_2fr]">
          <DoctorFinder key={`${start.doctorId}/${start.departmentCode}`} directory={await getDirectory()} start={start} />
          <div>
            <h2 className="mb-4 text-xl font-semibold">What happens next</h2>
            <ol className="list-decimal space-y-3 pl-5 text-[1rem] marker:font-semibold marker:text-primary">
              {NEXT.map((step) => (
                <li key={step} className="pl-1">{step}</li>
              ))}
            </ol>
          </div>
        </div>
      </Band>
    </>
  );
}
